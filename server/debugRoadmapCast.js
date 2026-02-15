const mongoose = require('mongoose');
const util = require('util');
const Role = require('./src/models/Role');
const UserRoleProgress = require('./src/models/UserRoleProgress');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/career-ai');

  const role = await Role.findOne({ slug: 'prompt-engineer' }).lean();
  const roadmap = {
    roleId: role._id.toString(),
    roleName: role.title,
    items: [
      {
        stepId: 'step-1',
        title: 'Test Step',
        description: 'desc',
        skills: ['A'],
        resources: [{ title: 'x', url: 'https://x.com', type: 'guide' }],
        durationWeeks: 2,
        completed: false,
        order: 1,
      },
    ],
  };

  try {
    const updated = await UserRoleProgress.findOneAndUpdate(
      { userId: 'debug-user' },
      { $push: { savedRoadmaps: roadmap }, $set: { lastActivity: new Date() } },
      { upsert: true, new: true }
    );
    console.log('ok', updated.savedRoadmaps.length);
  } catch (err) {
    console.error('message', err.message);
    console.error('name', err.name);
    console.error('path', err.path);
    console.error('reasonName', err.reason?.name);
    console.error('reasonMessage', err.reason?.message);
    console.error('reasonPath', err.reason?.path);
    console.error('reasonValue', err.reason?.value);
    console.error('reasonReasonName', err.reason?.reason?.name);
    console.error('reasonReasonMessage', err.reason?.reason?.message);
    console.error('reasonReasonPath', err.reason?.reason?.path);
    console.error('reasonReasonValue', err.reason?.reason?.value);
    console.error('full', util.inspect(err, { depth: 8 }));
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
