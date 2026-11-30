import 'dotenv/config'; // reads the .env file into process.env
import express from 'express';
import mongoose from 'mongoose';
import * as creatorData from './lib/creatorData.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Parses incoming JSON request bodies into req.body.
app.use(express.json());

// A request logger, handy when two servers are running side by side.
app.use((req, res, next) => {
	console.log(`[creator-api] ${req.method} ${req.path}`);
	next();
});

// --- GET /api/creators — list every creator ---------------------------------
app.get('/api/creators', async (req, res) => {
	try {
		// await means: pause here until the database answers, then carry on.
		const creators = await creatorData.getAll();
		res.json(creators);
	} catch (err) {
		console.error('Failed to read creators:', err.message);
		res.status(500).json({ error: 'Could not read creators' });
	}
});

// --- POST /api/creators — add a new creator ----------------------------------
app.post('/api/creators', async (req, res) => {
	try {
		// With no Content-Type header, req.body is undefined, so check first.
		if (!req.body) {
			return res.status(400).json({ error: 'name and uuid are all required' });
		}

		const { name, uuid } = req.body;

		// 400 = Bad Request: the caller left out something we need.
		if (!name || !uuid) {
			return res.status(400).json({ error: 'name and uuid are all required' });
		}

		const newCreator = await creatorData.create({ name, uuid });

		// 201 = Created: it worked AND a new creator now exists.
		res.status(201).json(newCreator);
	} catch (err) {
		console.error('Failed to create creator:', err.message);
		res.status(500).json({ error: 'Could not create creator' });
	}
});

// --- PATCH /api/creators/:id — change some fields of one creator --------------
// The URL says WHICH creator (:id). The JSON body says WHAT to change,
// e.g. { "favourite": true }.
app.patch('/api/creators/:id', async (req, res) => {
	try {
		if (!req.body) {
			return res.status(400).json({ error: 'a JSON body of changes is required' });
		}

		// The id stays as text: MongoDB ids are text, so there is no Number() here.
		const updated = await creatorData.update(req.params.id, req.body);

		// 404 = Not Found: the request was fine, but no creator has this id.
		if (!updated) {
			return res.status(404).json({ error: `No creator found with id ${req.params.id}` });
		}

		res.json(updated);
	} catch (err) {
		console.error('Failed to update creator:', err.message);
		res.status(500).json({ error: 'Could not update creator' });
	}
});

// --- DELETE /api/creators/:id — remove one creator ----------------------------
app.delete('/api/creators/:id', async (req, res) => {
	try {
		const removed = await creatorData.remove(req.params.id);

		if (!removed) {
			return res.status(404).json({ error: `No creator found with id ${req.params.id}` });
		}

		// 204 = No Content: it worked, and there is nothing left to send back.
		res.status(204).send();
	} catch (err) {
		console.error('Failed to delete creator:', err.message);
		res.status(500).json({ error: 'Could not delete creator' });
	}
});

// --- Connect to MongoDB, then start listening --------------------------------
// The connection string (MONGODB_URI) comes from .env. The database name is
// part of that string. The collection comes from the model's name (see
// models/Creator.js).
async function start() {
	try {
		// await means: pause here until Atlas answers, then carry on.
		await mongoose.connect(process.env.MONGODB_URI);
		console.log('Connected to MongoDB');
	} catch (err) {
		console.error('Could not connect to MongoDB. Check MONGODB_URI in .env:', err.message);
		process.exit(1);
	}

	app.listen(PORT, () => {
		console.log(`Sketch Gallery API listening on http://localhost:${PORT}`);
	});
}

start();
