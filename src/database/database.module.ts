import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { DatabaseConfig } from '../config/configuration';
import { buildTypeOrmOptions } from './data-source';

/**
 * TypeORM 런타임 연결 모듈.
 *
 * 연결 옵션은 data-source.ts(buildTypeOrmOptions)에서 공유받아 CLI 와 동일하게 유지한다.
 * 차이는 단 하나 — 런타임에서는 ConfigService 로 값을 주입받는다(직접 env 접근 금지 원칙).
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const db = config.get<DatabaseConfig>('database');
        if (!db) {
          // env.validation 이 통과했다면 도달 불가. 방어적 fail-fast.
          throw new Error(
            'database 설정이 비어 있습니다 (configuration.ts 확인).',
          );
        }
        return {
          ...buildTypeOrmOptions({
            host: db.host,
            port: db.port,
            username: db.username,
            password: db.password,
            database: db.name,
          }),
          // feature 모듈이 TypeOrmModule.forFeature 로 등록한 엔티티를 자동 수집.
          // (도메인 엔티티는 다음 세션에 urls/clicks 등에서 추가)
          autoLoadEntities: true,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
