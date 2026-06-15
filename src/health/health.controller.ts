import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { RedisHealthIndicator } from './redis.health';

/**
 * GET /health
 *
 * DB 와 Redis 연결을 동시에 점검한다. 둘 다 up 이면 200, 하나라도 down 이면 503.
 * 컨테이너 오케스트레이터(k8s readiness probe 등)나 로드밸런서가 이 응답으로
 * 트래픽 투입 여부를 판단할 수 있도록 표준 terminus 포맷으로 응답한다.
 */
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
    private readonly redis: RedisHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
      () => this.redis.isHealthy('redis'),
    ]);
  }
}
