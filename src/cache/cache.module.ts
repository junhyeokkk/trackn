import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import type { RedisConfig } from '../config/configuration';
import { CacheService } from './cache.service';
import { REDIS_CLIENT } from './redis.constants';

/**
 * 전역 캐시 모듈.
 *
 * @Global 로 선언해 어느 feature 모듈이든 import 없이 CacheService 를 주입받게 한다.
 * 여기서 만드는 ioredis 인스턴스는 "캐시 전용"이다 — BullMQ 는 자신의 연결을 따로 갖는다
 * (큐는 maxRetriesPerRequest: null 이 필수라 설정이 달라야 하므로 연결을 공유하지 않는다).
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Redis => {
        const redis = config.get<RedisConfig>('redis');
        if (!redis) {
          throw new Error(
            'redis 설정이 비어 있습니다 (configuration.ts 확인).',
          );
        }
        return new Redis({
          host: redis.host,
          port: redis.port,
          password: redis.password,
          // 캐시는 실패 시 빠르게 포기하고 원본(DB)으로 폴백하는 게 낫다 → 재시도 상한
          maxRetriesPerRequest: 3,
        });
      },
    },
    CacheService,
  ],
  exports: [REDIS_CLIENT, CacheService],
})
export class CacheModule {}
