import { redis } from "../config/redis";

class RedisService {
  async set(key: string,value: string,ttl?: number) {
    if (ttl) {
      await redis.set(key, value, {EX: ttl,});
      return;
    }

    await redis.set(key, value);
  }

  async get(key: string) {
    return redis.get(key);
  }

  async delete(key: string) {
    return redis.del(key);
  }

  async increment(key: string) {
    return redis.incr(key);
  }

  async expire(key: string,seconds: number) {
    return redis.expire(key,seconds);
  }
}

export const redisService = new RedisService();