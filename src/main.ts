import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigModule } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
    app.use(helmet());
    app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,         
      forbidNonWhitelisted: true, 
      transform: true,         
    }),
    
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
