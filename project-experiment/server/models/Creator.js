import mongoose from 'mongoose';

// 'name' is their most commonly used name - either their Minecraft username, social media handle, or name used on team annoucements
// 'uuid' is their Minecraft: Java Edition UUID - if an alternate account is used for an event it will be stored as their main account
// 'event' is the acronym of the event they teamed in
// 'creatorScore' is the score of the creator in that event
// 'teammateScore' is the score of the teammate in that event

const teammateSchema = new mongoose.Schema(
	{
		creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
		event: { type: String, required: true },
		color: { type: String, required: true },
		creatorScore: { type: Number, required: true },
		teammateScore: { type: Number, required: true }
	},
	{
		toJSON: { virtuals: true }
	}
);

const creatorSchema = new mongoose.Schema(
	{
		name: { type: String, required: true },
		uuid: { type: String, required: true },
		teammates: { type: [teammateSchema], default: [] }
	},
	{
		toJSON: { virtuals: true }
	}
);

const Creator = mongoose.model('Creator', creatorSchema);

export default Creator;
