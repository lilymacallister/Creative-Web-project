import { json } from '@sveltejs/kit';

export async function GET({ params, fetch }) {
	const username = params.username.trim();
	if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) {
		return json({ error: 'Enter a valid Minecraft username (3–16 letters, numbers, or underscores).' }, {
			status: 400
		});
	}

	try {
		const response = await fetch(
			`https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`
		);

		if (response.status === 204 || response.status === 404) {
			return json({ error: `No Minecraft profile was found for ${username}.` }, { status: 404 });
		}
		if (response.status === 429) {
			return json({ error: 'Minecraft API rate limit reached. Try again shortly.' }, { status: 429 });
		}
		if (!response.ok) {
			console.error(`Minecraft API responded with ${response.status} for username lookup.`);
			return json({ error: 'Minecraft API is unavailable. Try again shortly.' }, { status: 502 });
		}

		const profile = await response.json();
		if (typeof profile.id !== 'string' || !/^[0-9a-f]{32}$/i.test(profile.id)) {
			throw new Error('Minecraft API returned an invalid UUID.');
		}

		const uuid = profile.id.replace(
			/^([0-9a-f]{8})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{12})$/i,
			'$1-$2-$3-$4-$5'
		);

		return json({ username: profile.name, uuid });
	} catch (err) {
		console.error(`Failed to look up Minecraft username ${username}:`, err.message);
		return json({ error: 'Could not contact the Minecraft API. Try again shortly.' }, { status: 502 });
	}
}
