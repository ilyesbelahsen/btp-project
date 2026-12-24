import type Redis from 'ioredis';
import { RedisService } from './redis.service';

describe('RedisService', () => {
  it('closes the Redis connection during module shutdown', async () => {
    const quit = jest.fn().mockResolvedValue('OK');
    const service = new RedisService({ quit } as unknown as Redis);

    await service.onModuleDestroy();

    expect(quit).toHaveBeenCalledTimes(1);
  });
});
