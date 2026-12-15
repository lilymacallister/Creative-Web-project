import 'dotenv/config'; // reads the .env file into process.env
import express from 'express';
import mongoose from 'mongoose';
import * as creatorData from './lib/creatorData.js';
import * as eventData from './lib/eventData.js';
import * as teamData from './lib/teamData.js';
import * as participationData from './lib/participationData.js';
import * as eventImportData from './lib/eventImportData.js';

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

		const { name, uuid, aliases = [] } = req.body;

		// 400 = Bad Request: the caller left out something we need.
		if (!name || !uuid) {
			return res.status(400).json({ error: 'name and uuid are all required' });
		}
		if (!Array.isArray(aliases) || !aliases.every((alias) => typeof alias === 'string')) {
			return res.status(400).json({ error: 'aliases must be an array of names' });
		}

		const newCreator = await creatorData.create({ name, uuid, aliases });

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

app.get('/api/events', async (req, res) => {
	try {
		res.json(await eventData.getAll());
	} catch (err) {
		console.error('Failed to read events:', err.message);
		res.status(500).json({ error: 'Could not read events' });
	}
});

app.get('/api/events/:id', async (req, res) => {
	try {
		const event = await eventData.getById(req.params.id);
		if (!event) {
			return res.status(404).json({ error: `No event found with id ${req.params.id}` });
		}
		res.json(event);
	} catch (err) {
		console.error('Failed to read event:', err.message);
		res.status(500).json({ error: 'Could not read event' });
	}
});

app.post('/api/events', async (req, res) => {
	try {
		const { id, name, date } = req.body ?? {};
		if (!id || !name) {
			return res.status(400).json({ error: 'id and name are required' });
		}

		res.status(201).json(await eventData.create({ id, name, ...(date ? { date } : {}) }));
	} catch (err) {
		console.error('Failed to create event:', err.message);
		res.status(500).json({ error: 'Could not create event' });
	}
});

app.post('/api/events/import', async (req, res) => {
	try {
		const { event, teams } = req.body ?? {};
		if (!event?.id || !event?.name?.trim() || !Array.isArray(teams) || teams.length === 0) {
			return res.status(400).json({ error: 'Event ID, name, and at least one team are required.' });
		}

		for (const team of teams) {
			if (!team?.color?.trim() || !Array.isArray(team.creators) || team.creators.length === 0) {
				return res.status(400).json({ error: 'Every team must include a color and roster.' });
			}
			if (team.score !== undefined && (!Number.isFinite(team.score) || team.score < 0)) {
				return res.status(400).json({ error: 'Team scores must be non-negative numbers.' });
			}
			for (const creator of team.creators) {
				const hasExistingCreator = typeof creator?.creatorId === 'string' && creator.creatorId;
				const hasNewCreator =
					typeof creator?.newCreator?.name === 'string' &&
					creator.newCreator.name.trim() &&
					typeof creator.newCreator?.uuid === 'string' &&
					creator.newCreator.uuid.trim();
				if (
					typeof creator?.playerName !== 'string' ||
					!creator.playerName.trim() ||
					Boolean(hasExistingCreator) === Boolean(hasNewCreator)
				) {
					return res.status(400).json({
						error: 'Every player must have a name and either an existing creator or new creator details.'
					});
				}
				if (
					creator.individualScore !== undefined &&
					(!Number.isFinite(creator.individualScore) || creator.individualScore < 0)
				) {
					return res.status(400).json({ error: 'Individual scores must be non-negative numbers.' });
				}
			}
		}

		const result = await eventImportData.importEvent({ event, teams });
		res.status(201).json(result);
	} catch (err) {
		console.error('Failed to import MCC event:', err.message);
		if (err.code === 'IMPORT_VALIDATION' || err.code === 11000 || err.name === 'ValidationError') {
			return res.status(400).json({ error: 'Event or creator data is invalid or already exists.' });
		}
		res.status(500).json({ error: 'Could not import event data.' });
	}
});

app.get('/api/teams', async (req, res) => {
	try {
		res.json(await teamData.getAll());
	} catch (err) {
		console.error('Failed to read teams:', err.message);
		res.status(500).json({ error: 'Could not read teams' });
	}
});

app.post('/api/teams', async (req, res) => {
	try {
		const { event, color, score } = req.body ?? {};
		if (!event) {
			return res.status(400).json({ error: 'event is required' });
		}

		res.status(201).json(
			await teamData.create({
				event,
				...(color ? { color } : {}),
				...(score !== undefined ? { score } : {})
			})
		);
	} catch (err) {
		console.error('Failed to create team:', err.message);
		res.status(500).json({ error: 'Could not create team' });
	}
});

app.get('/api/participations', async (req, res) => {
	try {
		res.json(await participationData.getAll());
	} catch (err) {
		console.error('Failed to read participations:', err.message);
		res.status(500).json({ error: 'Could not read participations' });
	}
});

app.post('/api/participations', async (req, res) => {
	try {
		const { creator, event, team, individualScore } = req.body ?? {};
		if (!creator || !event || !team) {
			return res.status(400).json({ error: 'creator, event, and team are required' });
		}

		const selectedTeam = await teamData.getById(team);
		if (!selectedTeam || selectedTeam.event.toString() !== event) {
			return res.status(400).json({ error: 'team must belong to the selected event' });
		}

		res.status(201).json(
			await participationData.create({
				creator,
				event,
				team,
				...(individualScore !== undefined ? { individualScore } : {})
			})
		);
	} catch (err) {
		console.error('Failed to create participation:', err.message);
		res.status(500).json({ error: 'Could not create participation' });
	}
});

app.get('/api/team-links', async (req, res) => {
    try {
        // Get all participations
        const participations = await participationData.getAll();

        // Get all creators to map their IDs to names
        const creators = await creatorData.getAll();
        const creatorMap = creators.reduce((map, creator) => {
            map[creator._id.toString()] = creator.name; // Map creator ID to name
            return map;
        }, {});

        // Group participations by team
        const teamGroups = participations.reduce((groups, participation) => {
            const teamId = participation.team.toString();
            if (!groups[teamId]) {
                groups[teamId] = [];
            }
            groups[teamId].push(participation.creator.toString());
            return groups;
        }, {});

        // Create links between players in the same team
        const links = [];
        for (const teamId in teamGroups) {
            const players = teamGroups[teamId];
            for (let i = 0; i < players.length; i++) {
                for (let j = i + 1; j < players.length; j++) {
                    const source = creatorMap[players[i]];
                    const target = creatorMap[players[j]];

                    const existingLink = links.find(
                        link =>
                            (link.source === source && link.target === target) ||
                            (link.source === target && link.target === source)
                    );

                    if (existingLink) {
                        existingLink.value++;
                    } else {
                        // Add a new link if it doesn't exist
                        links.push({source: source, target: target, value: 1});
                    }
                }
            }
        }

        res.json(links);
    } catch (err) {
        console.error('Failed to generate graph links:', err.message);
        res.status(500).json({ error: 'Could not generate graph links' });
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
