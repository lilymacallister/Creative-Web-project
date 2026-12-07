import { error } from '@sveltejs/kit';
import { fetchStoredEvent } from '#lib/server/eventApi.js';

export async function load({ params }) {
	try {
		const id = params.id;
		const event = await fetchStoredEvent(id);
		return { event };
	} catch (err) {
		console.error('Failed to load stored event:', err.message);
		error(err.message.includes('was not found') ? 404 : 502, err.message);
	}
}
