import * as Joi from 'joi';

/**
 * 환경변수 검증 스키마 (fail-fast).
 *
 * ConfigModule.forRoot({ validationSchema }) 에 연결되어 부팅 시점에 .env 를 검증한다.
 * 필수 값이 없거나 형식이 틀리면 앱이 "조용히 잘못된 상태로 뜨는" 대신 즉시 죽는다 —
 * 잘못된 설정으로 운영에 올라가는 사고를 원천 차단하기 위함.
 */
export const validationSchema = Joi.object({
  // App
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(3000),

  // PostgreSQL — 자격증명은 필수
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),

  // Redis
  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').optional(),
});
