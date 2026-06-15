import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { RedisHealthIndicator } from './redis.health';

/**
 * 헬스체크 모듈.
 * TerminusModule 이 HealthCheckService 와 TypeOrmHealthIndicator 를 제공하고,
 * Redis 점검은 전역 CacheModule(CacheService)을 쓰는 RedisHealthIndicator 가 담당한다.
 */
@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
  providers: [RedisHealthIndicator],
})
export class HealthModule {}
