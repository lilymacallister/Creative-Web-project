<script>
	// `data` holds what load() in +page.server.js returned.
	let { data } = $props();

	let events = data.data.data;
</script>

<main>
	<h1>Event List</h1>
	<p><a href="/">← Home</a></p>

	<ul class="event-list">
		{#each events as event}
			<li class="event-card" style="border-left-color: #FF0000">
				<div class="primary-info-section">
					<strong>MCC {event}</strong>
					<span><a href="/events/{event}">View teams</a></span>
				</div>
			</li>
		{/each}
	</ul>
</main>

<style>
	main {
		max-width: 36rem;
		margin: 2rem auto;
		padding: 0 1.5rem;
		font-family: system-ui, sans-serif;
	}
	.event-list {
		list-style: none;
		padding: 0;
	}
	.event-card {
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-left: 6px solid #ccc;
		background: #f8f8f8;
		padding: 0.75rem 1rem;
		margin-bottom: 0.5rem;
		border-radius: 4px;
	}
	.primary-info-section {
		display: flex;
		flex-direction: column;
		width: 45%;
	}
</style>
