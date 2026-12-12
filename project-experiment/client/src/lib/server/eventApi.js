import { API_URL } from '$app/env/private';

export async function getTeamLinks() {
	const res = await fetch(`${API_URL}/api/team-links`);

	if (!res.ok) {
		throw new Error(`API responded with ${res.status}`);
	}

	return res.json();
}

export async function fetchCreators() {
	const res = await fetch(`${API_URL}/api/creators`);

	if (!res.ok) {
		throw new Error(`API responded with ${res.status}`);
	}

	return res.json();
}

export async function fetchStoredEvents() {
	// await means: pause here until Express answers, then carry on.
	const res = await fetch(`${API_URL}/api/events`);

	if (!res.ok) {
		throw new Error(`API responded with ${res.status}`);
	}

	return res.json();
}

export async function fetchStoredEvent(id) {
	const res = await fetch(`${API_URL}/api/events/${encodeURIComponent(id)}`);

	if (!res.ok) {
		const message = res.status === 404 ? `Event ${id} was not found in the database.` : `API responded with ${res.status}`;
		throw new Error(message);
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
