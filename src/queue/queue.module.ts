import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { RedisConfig } from '../config/configuration';
import { CLICK_QUEUE } from './queue.constants';

/**
 * BullMQ 큐 인프라 (연결 + 큐 등록 골격).
 *
 * - forRootAsync: 큐들이 공유할 Redis 연결 설정. BullMQ 는 블로킹 명령을 쓰므로
 *   내부적으로 maxRetriesPerRequest: null 인 전용 연결을 만든다(캐시용 ioredis 와 분리되는 이유).
 * - registerQueue: 클릭 이벤트 큐를 "이름만" 등록. 실제 processor/job 은 다음 세션에 추가.
 * - @Global + exports: 다른 모듈이 import 없이 @InjectQueue(CLICK_QUEUE) 로 주입받게 한다.
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redis = config.get<RedisConfig>('redis');
        if (!redis) {
          throw new Error(
            'redis 설정이 비어 있습니다 (configuration.ts 확인).',
          );
        }
        return {
          connection: {
            host: redis.host,
            port: redis.port,
            password: redis.password,
          },
        };
      },
    }),
    BullModule.registerQueue({ name: CLICK_QUEUE }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
