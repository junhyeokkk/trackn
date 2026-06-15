import { Injectable } from '@nestjs/common';
import {
  HealthIndicatorResult,
  HealthIndicatorService,
} from '@nestjs/terminus';
import { CacheService } from '../cache/cache.service';

/**
 * Redis 커스텀 헬스 인디케이터.
 *
 * terminus 에는 DB(TypeOrmHealthIndicator)용은 내장돼 있지만 ioredis 직접 ping 용은 없어
 * CacheService.ping() 결과로 up/down 을 판정한다. (terminus v11 의 HealthIndicatorService API)
 */
@Injectable()
export class RedisHealthIndicator {
  constructor(
    private readonly healthIndicatorService: HealthIndicatorService,
    private readonly cache: CacheService,
  ) {}

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const indicator = this.healthIndicatorService.check(key);
    try {
      const pong = await this.cache.ping();
      if (pong !== 'PONG') {
        return indicator.down({ message: `예상치 못한 ping 응답: ${pong}` });
      }
      return indicator.up();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'redis ping 실패';
      return indicator.down({ message });
    }
  }
}
