import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

/**
 * ioredis 클라이언트를 감싸는 얇은 추상화.
 *
 * 도메인 코드가 ioredis API 에 직접 묶이지 않도록 최소한의 캐시 인터페이스만 노출한다.
 * (이 프로젝트의 핵심인 "읽기 성능"은 다음 세션에서 단축 URL 조회를 이 서비스로 캐싱하며 드러난다.)
 */
@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  /** 연결 상태 확인용. 정상이면 'PONG'. 헬스체크에서 사용. */
  ping(): Promise<string> {
    return this.redis.ping();
  }

  get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  /** ttlSeconds 를 주면 만료시간과 함께 저장한다. */
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds && ttlSeconds > 0) {
      await this.redis.set(key, value, 'EX', ttlSeconds);
    } else {
      await this.redis.set(key, value);
    }
  }

  async del(key: string): Promise<number> {
    return this.redis.del(key);
  }

  /** graceful shutdown: 진행 중 명령을 마치고 연결을 닫는다. */
  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
    this.logger.log('Redis 연결을 정상 종료했습니다.');
  }
}
