import { Event } from '../models/Schemas.js';

export async function getAll() {
	return Event.find();
}

export async function getById(id) {
	return Event.findOne({id: id});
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
