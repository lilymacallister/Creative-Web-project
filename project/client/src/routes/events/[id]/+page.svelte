<script>
	let { data } = $props();

	let id = data.id;
	let eventData = data.eventData.data;

	let teams = [{
		name: "Red",
		color: "#FF5555"
	}, {
		name: "Orange",
		color: "#FFAA00"
	}, {
		name: "Yellow",
		color: "#FFFF55"
	}, {
		name: "Lime",
		color: "#55FF55"
	}, {
		name: "Green",
		color: "#00AA33"
	}, {
		name: "Cyan",
		color: "#00BB99"
	}, {
		name: "Aqua",
		color: "#55DDFF"
	}, {
		name: "Blue",
		color: "#5588FF"
	}, {
		name: "Purple",
		color: "#8833FF"
	}, {
		name: "Pink",
		color: "#FF55FF"
	}];
	
	console.log(id);
	console.log(eventData);
</script>

<main>
	<h1>MCC {id}</h1>
	<p><a href="/events/">← Event list</a></p>

	<ul class="team-list">
		{#each teams as team}
			<li class="team-card" style:--card-color={team.color}>
				<span class="swatch"></span>
				<h3>{team.name}</h3>
				<strong>Coins: {eventData.eventScores[team.name.toUpperCase()]}</strong>
				<h4>Players:</h4>
				{#each eventData.creators[team.name.toUpperCase()] as player}
					<p>{player} (Individual coins: {eventData.individualScores[player]})</p>
				{/each}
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
	.team-list {
		list-style: none;
		padding: 0;
	}
	.team-card {
		display: block;
		border: 1px solid #ddd;
		border-radius: 8px;
		padding: 1rem;
		text-decoration: none;
		color: inherit;
		transition: box-shadow 0.15s ease;
		margin-top: 1rem;
	}
	.swatch {
		display: block;
		width: 100%;
		height: 60px;
		border-radius: 4px;
		background: var(--card-color, #ccc);
		margin-bottom: 0.75rem;
	}
	h3 {
		margin: 0 0 0.35rem 0;
	}
	h4 {
		margin: 0 0 0.25rem 0;
	}
	p {
		margin: 0;
		color: #222;
		font-size: 0.9rem;
	}
</style>
