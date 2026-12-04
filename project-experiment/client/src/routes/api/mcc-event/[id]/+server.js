import { json } from '@sveltejs/kit';
import { getEvent } from '#lib/server/eventApi.js';

export async function GET({ params }) {
	const id = params.id.trim();
	if (!/^[A-Za-z0-9_-]+$/.test(id)) {
		return json({ error: 'Enter a valid MCC event ID.' }, { status: 400 });
	}

	try {
		const response = await getEvent(id);
		const eventData = response?.data;
		if (!eventData?.creators || typeof eventData.creators !== 'object') {
			throw new Error('The MCC API response did not contain a team roster.');
		}

		const teams = Object.entries(eventData.creators)
			.filter(([name]) => !['SPECTATORS', 'NONE'].includes(name.trim().toUpperCase()))
			.map(([color, creators]) => {
				if (!Array.isArray(creators) || !creators.every((name) => typeof name === 'string')) {
					throw new Error(`The MCC API returned an invalid roster for ${color}.`);
				}

				return {
					color,
					score: eventData.eventScores?.[color],
					creators: creators.map((name) => ({
						name,
						individualScore: eventData.individualScores?.[name]
					}))
				};
			});

		return json({ id, teams });
	} catch (err) {
		console.error(`Failed to load MCC event ${id}:`, err.message);
		return json({ error: `Could not load event ${id}: ${err.message}` }, { status: 502 });
	}
}
