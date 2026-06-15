/**
 * 타입 안전 환경설정.
 *
 * 원칙: 앱 코드에서는 절대 process.env 에 직접 접근하지 않는다.
 *       env → 타입이 있는 설정 객체로의 변환은 "오직 이 파일에서만" 일어나고,
 *       이후로는 ConfigService.get<T>() 를 통해서만 값을 읽는다.
 *       (마이그레이션 CLI 는 Nest DI 밖에서 돌기 때문에 data-source.ts 에서만 예외적으로 env 직접 접근)
 *
 * 값의 유효성(필수/형식)은 env.validation.ts 의 joi 스키마가 부팅 시점에 이미 보장하므로,
 * 여기서는 안전하게 파싱만 한다.
 */

export interface DatabaseConfig {
  readonly host: string;
  readonly port: number;
  readonly username: string;
  readonly password: string;
  readonly name: string;
}

export interface RedisConfig {
  readonly host: string;
  readonly port: number;
  readonly password?: string;
}

export interface AppConfiguration {
  readonly nodeEnv: string;
  readonly port: number;
  readonly database: DatabaseConfig;
  readonly redis: RedisConfig;
}

export default (): AppConfiguration => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'trackn',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME ?? 'trackn',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    // 빈 문자열이면 비밀번호 없음으로 취급 (로컬 Redis 기본값)
    password: process.env.REDIS_PASSWORD || undefined,
  },
});
