import mongoose from 'mongoose';

// 'name' is their most commonly used name - either their Minecraft username, social media handle, or name used on team annoucements
// 'uuid' is their Minecraft: Java Edition UUID - if an alternate account is used for an event it will be stored as their main account

const creatorSchema = new mongoose.Schema(
	{
		name: { type: String, required: true },
		uuid: { type: String, required: true }
	},
	{
		toJSON: { virtuals: true }
	}
);

const Creator = mongoose.model('Creator', creatorSchema);

export default Creator;
