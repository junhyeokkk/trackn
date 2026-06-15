import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // graceful shutdown: SIGTERM/SIGINT 수신 시 각 모듈의 OnModuleDestroy 를 호출해
  // DB/Redis/큐 연결을 깔끔히 닫는다 (연결 누수 방지).
  app.enableShutdownHooks();

  // 포트는 process.env 직접 접근 대신 ConfigService 로만 읽는다.
  const config = app.get(ConfigService);
  const port = config.get<number>('port') ?? 3000;

  await app.listen(port);
  Logger.log(`trackn 서버 실행 중: http://localhost:${port}`, 'Bootstrap');
}

void bootstrap();
