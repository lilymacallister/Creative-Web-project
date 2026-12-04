import { Team } from '../models/Schemas.js';

export async function getAll() {
	return Team.find();
}

export async function getById(id) {
	return Team.findById(id);
}

export async function create(data) {
	return Team.create(data);
}

export async function update(id, changes) {
	return Team.findByIdAndUpdate(id, changes, { new: true, runValidators: true });
}

export async function remove(id) {
	return Team.findByIdAndDelete(id);
}
