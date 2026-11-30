import { error } from '@sveltejs/kit';
import { getEvent } from '#lib/server/eventApi.js';

export async function load({ params }) {
	try {
		const id = params.id;
		const eventData = await getEvent(id);

		return { id, eventData };
	} catch (err) {
		console.error('Failed to reach the API:', err.message);

		// 502 = Bad Gateway: we could not get an answer from Express.
		error(502, "Couldn't reach the API. Is the Express server running?");
	}
}
