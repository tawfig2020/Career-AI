const Redis = require('ioredis');

async function clearRoleCache() {
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  const keys = await redis.keys('roles:*');
  if (keys.length) {
    await redis.del(...keys);
  }
  console.log(`cleared ${keys.length} role cache keys`);
  await redis.quit();
}

clearRoleCache().catch((err) => {
  console.error(err);
  process.exit(1);
});
