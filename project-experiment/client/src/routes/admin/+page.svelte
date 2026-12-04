<script>
	import { enhance } from '$app/forms';

	let { data } = $props();
	let eventId = $state('');
	let loadedEventId = $state('');
	let eventName = $state('');
	let eventDate = $state('');
	let teams = $state([]);
	let isLookingUp = $state(false);
	let isSaving = $state(false);
	let lookupError = $state('');
	let saveError = $state('');
	let saveMessage = $state('');

	function optionalNumber(value) {
		const text = String(value ?? '').trim();
		return text ? Number(text) : undefined;
	}

	function normalizeName(name) {
		return name.trim().toLowerCase();
	}

	function matchesCreatorName(creator, name) {
		return [creator.name, ...(creator.aliases ?? [])].some(
			(knownName) => normalizeName(knownName) === normalizeName(name)
		);
	}

	let importPayload = $derived(
		JSON.stringify({
			event: {
				id: loadedEventId,
				name: eventName.trim(),
				...(eventDate ? { date: eventDate } : {})
			},
			teams: teams.map((team) => ({
				color: team.color.trim(),
				score: team.score,
				creators: team.creators.map((creator) => ({
					playerName: creator.playerName,
					...(creator.creatorId === 'new'
						? {
								newCreator: {
									name: creator.newName.trim(),
									uuid: creator.newUuid.trim()
								}
							}
						: { creatorId: creator.creatorId }),
					...(optionalNumber(creator.individualScore) !== undefined
						? { individualScore: optionalNumber(creator.individualScore) }
						: {})
				}))
			}))
		})
	);

	async function lookupEvent(event) {
		event.preventDefault();
		lookupError = '';
		saveError = '';
		saveMessage = '';

		const id = eventId.trim();
		if (!/^[A-Za-z0-9_-]+$/.test(id)) {
			lookupError = 'Use a numeric event ID or an ID containing letters, numbers, underscores, or hyphens.';
			return;
		}

		isLookingUp = true;
		try {
			const response = await fetch(`/api/mcc-event/${encodeURIComponent(id)}`);
			const result = await response.json();
			if (!response.ok) throw new Error(result.error ?? `MCC API responded with ${response.status}.`);

			loadedEventId = result.id;
			eventName = '';
			eventDate = '';
			teams = result.teams.map((team) => ({
				color: team.color,
				score: team.score ?? '',
				creators: team.creators.map((player) => {
					const matchingCreator = data.creators.find((creator) =>
						matchesCreatorName(creator, player.name)
					);

					return {
						playerName: player.name,
						individualScore: player.individualScore ?? '',
						creatorId: matchingCreator?._id ?? 'new',
						newName: player.name,
						newUuid: '',
						isLookingUpUuid: false,
						uuidLookupError: ''
					};
				})
			}));
		} catch (err) {
			lookupError = err instanceof Error ? err.message : 'Could not load the MCC event.';
			loadedEventId = '';
			teams = [];
		} finally {
			isLookingUp = false;
		}
	}

	async function lookupUuid(player) {
		player.uuidLookupError = '';
		const username = player.newName.trim();
		if (!username) {
			player.uuidLookupError = 'Enter a Minecraft username first.';
			return;
		}

		player.isLookingUpUuid = true;
		try {
			const response = await fetch(`/api/minecraft-profile/${encodeURIComponent(username)}`);
			const result = await response.json();
			if (!response.ok) throw new Error(result.error ?? `Minecraft API responded with ${response.status}.`);
			player.newUuid = result.uuid;
		} catch (err) {
			player.uuidLookupError = err instanceof Error ? err.message : 'Could not look up this username.';
		} finally {
			player.isLookingUpUuid = false;
		}
	}

	function enhanceImport() {
		isSaving = true;
		saveError = '';
		saveMessage = '';

		return async ({ result, update }) => {
			isSaving = false;
			if (result.type === 'success') {
				saveMessage = result.data.message;
				eventId = '';
				loadedEventId = '';
				eventName = '';
				eventDate = '';
				teams = [];
			} else if (result.type === 'failure') {
				saveError = result.data?.error ?? 'Could not save event data.';
			}

			await update({ reset: false });
		};
	}
</script>

<main>
	<header>
		<a href="/">← Home</a>
		<h1>Import an MCC event</h1>
	</header>

	{#if saveMessage}
		<p class="notice success" role="status">{saveMessage}</p>
	{/if}
	{#if saveError}
		<p class="notice failure" role="alert">{saveError}</p>
	{/if}

	<section class="card lookup-card">
		<h2>Load event data</h2>
		<form onsubmit={lookupEvent}>
			<label>
				Event ID
				<input
					bind:value={eventId}
					name="eventId"
					required
					autocomplete="off"
					placeholder="e.g. 32 or P21"
				/>
			</label>
			<button type="submit" disabled={isLookingUp}>
				{isLookingUp ? 'Loading data' : 'Load from MCC API'}
			</button>
		</form>
		{#if lookupError}
			<p class="notice failure" role="alert">{lookupError}</p>
		{/if}
	</section>

	<div hidden={!loadedEventId}>
		<form method="POST" action="?/importEvent" use:enhance={enhanceImport}>
			<input type="hidden" name="payload" value={importPayload} />

			<section class="card event-card">
				<h2>Event Details</h2>
				<p>Loaded event ID: <strong>{loadedEventId}</strong></p>
				<div class="event-fields">
					<label>
						Event name
						<input bind:value={eventName} required autocomplete="off" />
					</label>
					<label>
						Event date <span class="optional">(optional)</span>
						<input bind:value={eventDate} type="date" />
					</label>
				</div>
			</section>

			<section class="roster-section">
				<h2>Event Players</h2>

				<div class="team-list">
					{#each teams as team}
						<article class="card team-card">
							<div class="team-heading">
								<h3>{team.color} Team</h3>
							</div>

							<div class="player-list">
								{#each team.creators as player}
									<div class="player-row">
										<div class="player-api-name">
											<strong>{player.playerName}</strong>
										</div>
										<label>
											Creator
											<select bind:value={player.creatorId} required>
												<option value="new">Add new creator</option>
												{#each data.creators as creator}
													<option value={creator._id}>
														{creator.name}
													</option>
												{/each}
											</select>
										</label>
										{#if player.creatorId === 'new'}
											<label>
												New creator name
												<input
													bind:value={player.newName}
													oninput={() => {
														player.newUuid = '';
														player.uuidLookupError = '';
													}}
													required
													autocomplete="off"
												/>
											</label>
											<div>
												<div class="uuid-lookup">
													<label>
														Minecraft UUID
														<input bind:value={player.newUuid} required autocomplete="off" />
													</label>
													<button
														type="button"
														class="lookup-button"
														onclick={() => lookupUuid(player)}
														disabled={player.isLookingUpUuid}
													>
														{player.isLookingUpUuid ? 'Looking up…' : 'Look up UUID'}
													</button>
												</div>
												{#if player.uuidLookupError}
													<p class="lookup-error" role="alert">{player.uuidLookupError}</p>
												{/if}
											</div>
										{/if}
									</div>
								{/each}
							</div>
						</article>
					{/each}
				</div>
			</section>

			<button class="save-button" type="submit" disabled={isSaving}>
				{isSaving ? 'Saving event…' : 'Save event and roster'}
			</button>
		</form>
	</div>
</main>

<style>
	main {
		max-width: 70rem;
		margin: 2rem auto;
		padding: 0 1.25rem 3rem;
		font-family: system-ui, sans-serif;
		color: #202124;
	}

	header {
		margin-bottom: 1.5rem;
	}

	header a {
		color: #3156a3;
	}

	h1 {
		margin: 0.75rem 0 0.25rem;
	}

	header p,
	.section-hint {
		color: #555;
	}

	.card {
		border: 1px solid #d8dce2;
		border-radius: 0.75rem;
		padding: 1.25rem;
		background: #fff;
		box-shadow: 0 2px 8px rgb(20 30 50 / 6%);
	}

	.lookup-card {
		max-width: 34rem;
		margin-bottom: 1.5rem;
	}

	.lookup-card form,
	.event-fields {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.9rem;
		align-items: end;
	}

	.event-fields {
		grid-template-columns: 2fr 1fr;
	}

	label {
		display: grid;
		gap: 0.35rem;
		font-weight: 600;
	}

	input,
	select {
		box-sizing: border-box;
		width: 100%;
		min-height: 2.6rem;
		padding: 0.5rem 0.65rem;
		border: 1px solid #aeb5bf;
		border-radius: 0.35rem;
		background: white;
		color: inherit;
		font: inherit;
	}

	button {
		justify-self: start;
		padding: 0.6rem 1rem;
		border: 0;
		border-radius: 0.4rem;
		background: #3156a3;
		color: white;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	button:disabled {
		background: #8d98aa;
		cursor: not-allowed;
	}

	.event-card,
	.roster-section {
		margin-bottom: 1.5rem;
	}

	.event-card p {
		margin: 0 0 1rem;
	}

	.optional {
		color: #626a75;
		font-size: 0.85rem;
		font-weight: 400;
	}

	.section-hint {
		margin-top: -0.5rem;
	}

	.team-list {
		display: grid;
		gap: 1rem;
	}

	.team-heading {
		display: flex;
		gap: 1rem;
		align-items: end;
		justify-content: space-between;
		margin-bottom: 1rem;
	}

	h2,
	h3 {
		margin: 0 0 0.75rem;
	}

	.team-heading h3 {
		margin-bottom: 0;
	}

	.team-heading label {
		width: min(12rem, 45%);
	}

	.player-list {
		display: grid;
		gap: 0.75rem;
	}

	.player-row {
		display: grid;
		grid-template-columns: minmax(9rem, 1fr) repeat(3, minmax(10rem, 1.4fr));
		gap: 0.75rem;
		align-items: end;
		padding-top: 0.75rem;
		border-top: 1px solid #e5e8ec;
	}

	.player-api-name {
		display: grid;
		gap: 0.25rem;
		padding-bottom: 0.6rem;
	}

	.player-api-name span {
		color: #626a75;
		font-size: 0.8rem;
	}

	.uuid-lookup {
		display: flex;
		gap: 0.5rem;
		align-items: end;
	}

	.uuid-lookup label {
		flex: 1;
		min-width: 0;
	}

	.lookup-button {
		flex-shrink: 0;
		padding: 0.55rem 0.7rem;
		font-size: 0.85rem;
	}

	.lookup-error {
		margin: 0.35rem 0 0;
		color: #8c2520;
		font-size: 0.85rem;
	}

	.save-button {
		font-size: 1rem;
	}

	.notice {
		margin: 0 0 1rem;
		padding: 0.75rem 1rem;
		border-radius: 0.4rem;
	}

	.success {
		background: #e7f5eb;
		color: #155d2d;
	}

	.failure {
		background: #fcebea;
		color: #8c2520;
	}

	@media (max-width: 700px) {
		.lookup-card form,
		.event-fields,
		.player-row {
			grid-template-columns: 1fr;
		}

		.team-heading {
			align-items: start;
			flex-direction: column;
		}

		.team-heading label {
			width: 100%;
		}
	}
</style>
