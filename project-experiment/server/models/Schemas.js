import mongoose from 'mongoose';

const creatorSchema = new mongoose.Schema(
	{
		uuid: { type: String, required: true, unique: true },
		name: { type: String, required: true },
		aliases: { type: [{ type: String, trim: true }], default: [] }
	},
	{ timestamps: true }
);

const eventSchema = new mongoose.Schema(
	{
		id: { type: String, required: true, unique: true },
		name: { type: String, required: true },
		date: { type: Date }
	},
	{ timestamps: true }
);

const teamSchema = new mongoose.Schema(
	{
		event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
		color: { type: String, trim: true },
		score: { type: Number }
	},
	{ timestamps: true }
);

const participationSchema = new mongoose.Schema(
	{
		creator: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
		event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
		team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
		playerName: { type: String, trim: true },
		individualScore: { type: Number }
	},
	{ timestamps: true }
);

const Creator = mongoose.model('Creator', creatorSchema);
const Event = mongoose.model('Event', eventSchema);
const Team = mongoose.model('Team', teamSchema);
const Participation = mongoose.model('Participation', participationSchema);

export { Creator, Event, Team, Participation };
