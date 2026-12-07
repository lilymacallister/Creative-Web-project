<script>
	let { data } = $props();

	const teamColors = {
		RED: '#ff5555',
		ORANGE: '#ffaa00',
		YELLOW: '#ffff55',
		LIME: '#55ff55',
		GREEN: '#00aa33',
		CYAN: '#00bb99',
		AQUA: '#55ddff',
		BLUE: '#5588ff',
		PURPLE: '#8833ff',
		PINK: '#ff55ff'
	};

	const rainbowOrder = Object.keys(teamColors);
	let event = $derived(data.event);
	let teams = $derived(
		[...event.teams].sort((first, second) => {
			const firstIndex = rainbowOrder.indexOf(first.color?.toUpperCase());
			const secondIndex = rainbowOrder.indexOf(second.color?.toUpperCase());
			return (firstIndex < 0 ? rainbowOrder.length : firstIndex) -
				(secondIndex < 0 ? rainbowOrder.length : secondIndex);
		})
	);
</script>

<main>
	<a href="/events/">← Event list</a>
	<header>
		<h1>{event.name}</h1>
	</header>

	<ul class="team-list">
		{#each teams as team}
			<li
				class="team-card"
				style:--team-color={teamColors[team.color?.toUpperCase()] ?? '#667085'}
			>
				<div class="team-heading">
					<span class="swatch" aria-hidden="true"></span>
					<h2>{team.color || 'Team'}</h2>
				</div>

				<p class="team-score">Team score: <strong>{team.score}</strong></p>

				<ul class="player-list">
					{#each team.players as player}
						<li>
							<span>{player.name}</span>
							<span class="player-score">{player.individualScore} individual coins</span>
						</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>
</main>

<style>
	main {
		max-width: 62rem;
		margin: 2rem auto;
		padding: 0 1.25rem 3rem;
		font-family: system-ui, sans-serif;
		color: #202124;
	}

	main > a {
		color: #3156a3;
	}

	header {
		margin: 1.25rem 0 2rem;
	}

	h1 {
		margin: 0.25rem 0;
	}

	.team-list,
	.player-list {
		list-style: none;
		padding: 0;
	}

	.team-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		gap: 1rem;
	}

	.team-card {
		border: 1px solid #d8dce2;
		border-top: 5px solid var(--team-color);
		border-radius: 0.75rem;
		padding: 1rem;
		background: #fff;
	}

	.team-heading {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.team-heading h2 {
		margin: 0;
		font-size: 1.2rem;
	}

	.swatch {
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 50%;
		background: var(--team-color);
	}

	.team-score {
		margin: 0.65rem 0 0;
	}

	.player-list {
		margin: 0.9rem 0 0;
	}

	.player-list li {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.5rem 0;
		border-top: 1px solid #eceef1;
	}

	.player-score {
		color: #626a75;
		font-size: 0.9rem;
	}

	@media (max-width: 520px) {
		.player-list li {
			flex-direction: column;
			gap: 0.15rem;
		}
	}
</style>
