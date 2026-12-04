import { Participation } from '../models/Schemas.js';

export async function getAll() {
	return Participation.find();
}

export async function create(data) {
	return Participation.create(data);
}

export async function update(id, changes) {
	return Participation.findByIdAndUpdate(id, changes, { new: true, runValidators: true });
}

export async function remove(id) {
	return Participation.findByIdAndDelete(id);
}
