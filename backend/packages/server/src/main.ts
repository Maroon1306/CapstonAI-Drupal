import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import * as express from 'express';
import { json, urlencoded } from 'body-parser';
import path from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const basicAuth = require('express-basic-auth');

async function bootstrap() {
  const app = await NestFactory.create<any>(AppModule);

  const allowedOrigins =
    process.env.NODE_ENV === 'production'
      ? ['https://ton-site-en-prod.com']
      : true; // ✅ autoriser toutes les origines en développement

  app.enableCors({
    origin:
      allowedOrigins === true
        ? true
        : (origin, callback) => {
            console.log('CORS origin request:', origin);

            if (!origin || allowedOrigins.includes(origin)) {
              callback(null, true);
            } else {
              callback(
                new Error('Not allowed by CORS (origin not whitelisted)'),
              );
            }
          },
    credentials: true,
  });

  app.useStaticAssets(path.join(__dirname, '..', 'public'));
  app.useStaticAssets(path.join(__dirname, '..', 'assets'));

  // 🟠 Exception pour Stripe Webhook : raw body uniquement sur CE endpoint
  app.use('/stripe/webhook', express.raw({ type: 'application/json' }));

  // 🟢 Parser normal pour toutes les routes (JSON)
  app.use(json());
  app.use(urlencoded({ extended: true }));

  app.use(
    ['/api-docs'],
    basicAuth({
      challenge: true,
      users: {
        admin: process.env.SWAGGER_USER || 'admin',
        [process.env.SWAGGER_USER || 'admin']:
          process.env.SWAGGER_PASSWORD || 'secretSwaggerCapstonai!',
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('API CapstonAI')
    .setDescription('Documentation des endpoints des API CapstonAI')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  // await app.listen(process.env.SERVER_PORT || 4000, '0.0.0.0');
  await app.listen(process.env.SERVER_PORT);

  console.log(`🚀 Application démarrée sur ${process.env.SERVER_URL}`);
}

bootstrap();
