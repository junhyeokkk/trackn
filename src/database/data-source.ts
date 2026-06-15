import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';

/**
 * TypeORM 연결 설정의 단일 출처(single source of truth).
 *
 * 같은 옵션을 두 곳에서 쓴다:
 *   1) 런타임(Nest)   — database.module.ts 가 ConfigService 값으로 buildTypeOrmOptions 호출
 *   2) 마이그레이션 CLI — 이 파일이 export 하는 default DataSource (package.json 의 typeorm 스크립트)
 *
 * 엔티티/마이그레이션 경로를 한 곳에만 정의해 둘이 어긋나지 않게 한다.
 */
export function buildTypeOrmOptions(opts: {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}): DataSourceOptions {
  return {
    type: 'postgres',
    host: opts.host,
    port: opts.port,
    username: opts.username,
    password: opts.password,
    database: opts.database,
    // 컴파일 전(.ts, CLI)·후(.js, 런타임) 모두 매칭되도록 두 확장자를 모두 포함
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    migrationsTableName: 'migrations',
    // 스키마는 오직 마이그레이션으로만 관리한다. synchronize 는 절대 true 로 두지 않는다.
    synchronize: false,
  };
}

/**
 * 마이그레이션 CLI(typeorm-ts-node-commonjs) 전용 DataSource.
 * CLI 는 Nest DI 밖에서 실행되므로, 앱의 "process.env 직접 접근 금지" 원칙에서
 * 유일하게 허용되는 예외 지점이다. (.env 는 상단 dotenv/config 가 로드)
 */
export default new DataSource(
  buildTypeOrmOptions({
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'trackn',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'trackn',
  }),
);
