import { error } from '@sveltejs/kit';
import { getTeamLinks, fetchCreators } from '#lib/server/eventApi.js';

export async function load() {
	try {
		// await means: pause here until Express answers, then carry on.
		const links = await getTeamLinks();
        const creators = await fetchCreators();
        const data = {links: links, nodes: creators};
        console.log(data);
		return { data };
	} catch (err) {
		console.error('Failed to reach the API:', err.message);

		// 502 = Bad Gateway: we could not get an answer from Express.
		error(502, "Couldn't reach the API. Is the Express server running?");
	}
}
