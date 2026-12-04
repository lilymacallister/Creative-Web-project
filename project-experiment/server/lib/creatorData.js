import { Creator } from '../models/Schemas.js';

export async function getAll() {
	return Creator.find();
}

export async function create(data) {
	return Creator.create(data);
}

export async function update(id, changes) {
	return Creator.findByIdAndUpdate(id, changes, { new: true, runValidators: true });
}

export async function remove(id) {
	return Creator.findByIdAndDelete(id);
}
