import { API_URL } from '$app/env/private';

export async function fetchStoredEvents() {
	// await means: pause here until Express answers, then carry on.
	const res = await fetch(`${API_URL}/api/events`);

	if (!res.ok) {
		throw new Error(`API responded with ${res.status}`);
	}

	return res.json();
}

export async function fetchEvents() {
	const res = await fetch(`https://api.mcchampionship.com/v1/events`);

	if (!res.ok) {
		throw new Error(`API responded with ${res.status}`);
	}

	return res.json();
}

export async function getEvent(id) {
	const res = await fetch(`https://api.mcchampionship.com/v1/rundown/${id}`);

	if (!res.ok) {
		throw new Error(`API responded with ${res.status}`);
	}

	return res.json();
}
