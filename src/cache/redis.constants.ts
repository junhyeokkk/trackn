/**
 * ioredis 클라이언트의 DI 주입 토큰.
 * 문자열 대신 Symbol 을 써서 다른 provider 와의 우발적 토큰 충돌을 막는다.
 */
export const REDIS_CLIENT = Symbol('REDIS_CLIENT');
