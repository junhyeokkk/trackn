import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from './cache/cache.module';
import configuration from './config/configuration';
import { validationSchema } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { QueueModule } from './queue/queue.module';

/**
 * 루트 모듈.
 *
 * ConfigModule 을 가장 먼저, isGlobal 로 올려 다른 모듈이 ConfigService 를 바로 주입받게 한다.
 * - load: env → 타입 설정 매핑 (configuration.ts)
 * - validationSchema: 부팅 시 env 검증 (env.validation.ts), abortEarly:false 로 모든 오류를 한 번에 보고
 *
 * 인프라(Database/Cache/Queue)와 운영(Health) 모듈만 연결한다.
 * 도메인 모듈(urls/analytics/clicks)은 다음 세션에 추가.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
      validationOptions: { abortEarly: false },
    }),
    DatabaseModule,
    CacheModule,
    QueueModule,
    HealthModule,
  ],
})
export class AppModule {}
