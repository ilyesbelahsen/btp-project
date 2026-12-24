import { NestFactory } from '@nestjs/core';
import { HttpStatus, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { getAllowedBackofficeOrigins } from './common/backoffice-origin';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  app.setGlobalPrefix('api');
  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const configuredOrigins = [
    process.env.WEB_APP_ORIGIN,
    ...getAllowedBackofficeOrigins(),
  ]
    .filter(Boolean)
    .flatMap(
      (origins) => origins?.split(',').map((origin) => origin.trim()) ?? [],
    );

  app.use((request: Request, response: Response, next: NextFunction) => {
    const isUnsafeMethod = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
    const hasWebSessionCookie = Boolean(
      request.cookies?.btp_access_token || request.cookies?.btp_refresh_token,
    );
    const isWebAuthEndpoint = request.path.startsWith('/api/auth/web/');

    if (!isUnsafeMethod || (!hasWebSessionCookie && !isWebAuthEndpoint)) {
      next();
      return;
    }

    const origin = request.get('origin');
    const isConfiguredOrigin = origin
      ? configuredOrigins.includes(origin)
      : false;
    const isLocalDevelopmentOrigin =
      process.env.NODE_ENV !== 'production' &&
      Boolean(
        origin && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin),
      );

    if (isConfiguredOrigin || isLocalDevelopmentOrigin) {
      next();
      return;
    }

    response.status(HttpStatus.FORBIDDEN).json({
      statusCode: HttpStatus.FORBIDDEN,
      message: 'Origine non autorisée',
    });
  });

  app.enableCors({
    origin: [
      ...configuredOrigins,
      'http://localhost:3001',
      'http://localhost:8081',
      'http://localhost:19006',
      'http://localhost:3000',
      /^http:\/\/localhost:\d+$/,
      /^http:\/\/127\.0\.0\.1:\d+$/,
    ],
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('BTP API')
    .setDescription('API de gestion de chantier et pointage')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
