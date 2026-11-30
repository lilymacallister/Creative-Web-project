import { error } from '@sveltejs/kit';
import { fetchEvents } from '#lib/server/eventApi.js';

export async function load() {
	try {
		// await means: pause here until Express answers, then carry on.
		const data = await fetchEvents();
		return { data };
	} catch (err) {
		console.error('Failed to reach the API:', err.message);

		// 502 = Bad Gateway: we could not get an answer from Express.
		error(502, "Couldn't reach the API. Is the Express server running?");
	}
}
