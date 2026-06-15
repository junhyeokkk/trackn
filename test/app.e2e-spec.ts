import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Health (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // 인프라(DB/Redis)가 떠 있으면 200, 아니면 503 이지만
  // 어느 쪽이든 terminus 표준 포맷(status 필드)으로 응답해야 한다.
  it('/health (GET) responds with a terminus status payload', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect((res) => {
        expect(res.body).toHaveProperty('status');
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
