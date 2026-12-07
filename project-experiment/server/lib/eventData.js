import { Event, Participation, Team } from '../models/Schemas.js';

export async function getAll() {
	return Event.find();
}

export async function getById(id) {
	const event = await Event.findOne({ id }).lean();
	if (!event) return null;

	const [teams, participations] = await Promise.all([
		Team.find({ event: event._id }).sort({ color: 1 }).lean(),
		Participation.find({ event: event._id }).populate('creator', 'name').lean()
	]);

	const playersByTeam = new Map(teams.map((team) => [String(team._id), []]));
	for (const participation of participations) {
		const players = playersByTeam.get(String(participation.team));
		if (!players || !participation.creator) continue;

		players.push({
			name: participation.playerName || participation.creator.name,
			individualScore: participation.individualScore
		});
	}

	return {
		...event,
		teams: teams.map((team) => ({
			_id: team._id,
			color: team.color,
			score: team.score,
			players: playersByTeam.get(String(team._id))
		}))
	};
}

export async function create(data) {
	return Event.create(data);
}

export async function update(id, changes) {
	return Event.findByIdAndUpdate(id, changes, { new: true, runValidators: true });
}

export async function remove(id) {
	return Event.findByIdAndDelete(id);
}
