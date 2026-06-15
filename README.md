# trackn

URL 단축 + 클릭 분석 서비스. **단축 기능 자체보다 백엔드 설계 역량**(읽기 성능·비동기 처리·운영성)을
보여주는 것이 목적인 포트폴리오 프로젝트다.

## 핵심 설계 의도

| 관심사 | 선택 | 이유 |
|--------|------|------|
| 읽기 성능 | **Redis 캐시** (ioredis) | 단축 URL 조회는 압도적 read-heavy. 다음 단계에서 조회 경로를 캐싱한다. |
| 쓰기/이벤트 | **BullMQ 큐** (Redis 기반) | 클릭 집계를 리다이렉트 응답에서 분리해 비동기 처리한다. |
| 스키마 관리 | **TypeORM 마이그레이션** (`synchronize: false`) | 스키마 변경을 코드로 추적·재현. 운영 사고 방지. |
| 설정 안전성 | **@nestjs/config + joi 검증** | 잘못된 env면 부팅 자체를 막는다(fail-fast). |
| 운영성 | **@nestjs/terminus 헬스체크** | DB/Redis 연결 상태를 표준 포맷으로 노출. |

> 이번 단계는 **인프라 뼈대**만 세운 상태다. 도메인 로직(단축/리다이렉트/집계)은 다음 단계에서 추가한다.

## 기술 스택

- **NestJS 11** + TypeScript
- **PostgreSQL 16** + TypeORM (마이그레이션 기반)
- **Redis 7** (ioredis) — 캐시
- **BullMQ** — 비동기 큐 (Redis 기반)
- **Docker Compose** — 로컬 Postgres/Redis

## 프로젝트 구조

```
src/
├── main.ts                # 부팅 + graceful shutdown
├── app.module.ts          # 루트 모듈 (인프라/운영 모듈 조립)
├── config/                # 타입 설정 + joi env 검증
├── database/              # TypeORM 연결 + 공유 DataSource + migrations/
├── cache/                 # ioredis 전역 모듈 (CacheService)
├── queue/                 # BullMQ 연결 + 큐 등록 골격
├── health/                # GET /health (terminus)
├── common/                # (다음 단계) 인터셉터/필터/유틸
├── urls/                  # (다음 단계) 단축 URL 도메인
├── analytics/             # (다음 단계) 분석
└── clicks/                # (다음 단계) 클릭 이벤트 처리
```

## Getting Started

### 사전 요구사항

- Node.js 20+ (개발은 22.x 기준)
- Docker Desktop (Postgres/Redis 구동용)

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 준비

```bash
cp .env.example .env
```

`.env` 는 git 에 커밋되지 않는다. 기본값은 아래 docker-compose 설정과 일치한다.
모든 변수는 부팅 시 `src/config/env.validation.ts` 의 joi 스키마로 검증된다 — 누락/형식 오류면 앱이 뜨지 않는다.

### 3. 인프라 기동 (Postgres + Redis)

```bash
docker compose up -d
```

healthcheck 가 `healthy` 가 될 때까지 기다린다(보통 수 초).

```bash
docker compose ps   # STATUS 가 (healthy) 인지 확인
```

### 4. 앱 실행

```bash
npm run start:dev
```

부팅에 성공하면 로그에 다음이 찍힌다:

```
[Bootstrap] trackn 서버 실행 중: http://localhost:3000
```

### 5. 헬스체크 확인

```bash
curl http://localhost:3000/health
```

DB·Redis 둘 다 정상이면 **200** 과 함께:

```json
{
  "status": "ok",
  "info": { "database": { "status": "up" }, "redis": { "status": "up" } },
  "error": {},
  "details": { "database": { "status": "up" }, "redis": { "status": "up" } }
}
```

하나라도 끊겨 있으면 **503** 과 함께 해당 항목이 `down` 으로 표시된다.

### 정리

```bash
docker compose down        # 컨테이너 중지 (볼륨 유지)
docker compose down -v     # 볼륨까지 삭제 (데이터 초기화)
```

## 데이터베이스 마이그레이션

스키마는 `synchronize: false` 정책에 따라 **오직 마이그레이션으로만** 관리한다.

```bash
# 엔티티 변경분으로 마이그레이션 생성 (도메인 엔티티 추가 후)
npm run migration:generate -- src/database/migrations/<MigrationName>

# 빈 마이그레이션 직접 작성
npm run migration:create -- src/database/migrations/<MigrationName>

# 적용 / 롤백
npm run migration:run
npm run migration:revert
```

## 사용 가능한 스크립트

| 스크립트 | 설명 |
|----------|------|
| `npm run start:dev` | 워치 모드 개발 서버 |
| `npm run build` | 프로덕션 빌드(타입체크 포함) |
| `npm test` / `npm run test:e2e` | 유닛 / E2E 테스트 |
| `npm run lint` | ESLint (자동 수정) |
| `npm run migration:*` | TypeORM 마이그레이션 (위 참조) |
