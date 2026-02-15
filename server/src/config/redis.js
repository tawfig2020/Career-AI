const Redis = require('ioredis');

let redis = null;

async function connectRedis() {
  try {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          console.warn('Redis unavailable – running without cache');
          return null;
        }
        return Math.min(times * 200, 2000);
      },
    });

    redis.on('connect', () => console.log('Redis connected'));
    redis.on('error', (err) => console.warn('Redis error:', err.message));
  } catch (err) {
    console.warn('Redis connection failed – running without cache:', err.message);
  }
}

function getRedis() {
  return redis;
}

async function cacheGet(key) {
  if (!redis) return null;
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

async function cacheSet(key, value, ttlSeconds = 3600) {
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // silent fail
  }
}

async function cacheDel(pattern) {
  if (!redis) return;
  try {
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(...keys);
  } catch {
    // silent fail
  }
}

module.exports = { connectRedis, getRedis, cacheGet, cacheSet, cacheDel };
