import { fail, error } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';

const apiUrl = API_URL.replace(/\/+$/, '');

async function getList(fetch, path) {
	const response = await fetch(`${apiUrl}${path}`);
	if (!response.ok) {
		throw new Error(`API responded with ${response.status} for ${path}`);
	}
	return response.json();
}

export async function load({ fetch }) {
	try {
		const creators = await getList(fetch, '/api/creators');
		return { creators };
	} catch (err) {
		console.error('Failed to load admin data:', err.message);
		error(502, 'Could not load saved data. Check that the API server is running.');
	}
}

export const actions = {
	importEvent: async ({ request, fetch }) => {
		const formData = await request.formData();
		let payload;
		try {
			payload = JSON.parse(String(formData.get('payload') ?? ''));
		} catch {
			return fail(400, { error: 'Event data is invalid. Look up the event again and retry.' });
		}

		if (
			!payload?.event?.id ||
			!payload.event.name?.trim() ||
			!Array.isArray(payload.teams) ||
			payload.teams.length === 0
		) {
			return fail(400, { error: 'Event name and at least one team are required.' });
		}

		for (const team of payload.teams) {
			if (!team.color || !Array.isArray(team.creators) || team.creators.length === 0) {
				return fail(400, { error: 'Every team must have a color and roster.' });
			}
			for (const creator of team.creators) {
				if (
					!creator.playerName ||
					(!creator.creatorId && (!creator.newCreator?.name?.trim() || !creator.newCreator?.uuid?.trim()))
				) {
					return fail(400, {
						error: `Choose an existing creator or provide a name and UUID for ${creator.playerName || 'each player'}.`
					});
				}
			}
		}

		const response = await fetch(`${apiUrl}/api/events/import`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});
		const result = await response.json();

		if (!response.ok) {
			return fail(response.status, { error: result.error ?? 'Could not import event data.' });
		}

		return { message: `Saved event and linked ${result.participationCount} players.` };
	}
};
