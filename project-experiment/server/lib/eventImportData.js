import mongoose from 'mongoose';
import { Creator, Event, Participation, Team } from '../models/Schemas.js';

function normalizeName(name) {
	return name.trim().toLowerCase();
}

async function addAliasIfUnknown(creator, playerName, session) {
	const knownNames = [creator.name, ...(creator.aliases ?? [])];
	const isKnown = knownNames.some(
		(name) => typeof name === 'string' && normalizeName(name) === normalizeName(playerName)
	);

	if (!isKnown) {
		creator.aliases.push(playerName.trim());
		await creator.save({ session });
	}
}

export async function importEvent(data) {
	const session = await mongoose.startSession();
	let participationCount = 0;
	let creatorCount = 0;

	try {
		await session.withTransaction(async () => {
			const [event] = await Event.create(
				[
					{
						id: data.event.id,
						name: data.event.name,
						...(data.event.date ? { date: data.event.date } : {})
					}
				],
				{ session }
			);

			participationCount = 0;
			creatorCount = 0;

			for (const teamData of data.teams) {
				const [team] = await Team.create(
					[
						{
							event: event._id,
							color: teamData.color,
							...(teamData.score !== undefined ? { score: teamData.score } : {})
						}
					],
					{ session }
				);

				for (const member of teamData.creators) {
					let creator;
					if (member.creatorId) {
						creator = await Creator.findById(member.creatorId).session(session);
						if (!creator) {
							const err = new Error('A selected creator no longer exists.');
							err.code = 'IMPORT_VALIDATION';
							throw err;
						}
					} else {
						[creator] = await Creator.create(
							[{ name: member.newCreator.name, uuid: member.newCreator.uuid }],
							{ session }
						);
						creatorCount += 1;
					}

					await addAliasIfUnknown(creator, member.playerName, session);

					await Participation.create(
						[
							{
								creator: creator._id,
								event: event._id,
								team: team._id,
								playerName: member.playerName,
								...(member.individualScore !== undefined
									? { individualScore: member.individualScore }
									: {})
							}
						],
						{ session }
					);
					participationCount += 1;
				}
			}
		});

		return { participationCount, creatorCount };
	} finally {
		await session.endSession();
	}
}
