import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('Sistema de Gestión de Equipos y Sorteos')
    .setDescription(
      'API REST para administrar equipos, jugadores, grupos y realizar sorteos automáticos equitativos',
    )
    .setVersion('1.0.0')
    .addTag(
      'Equipos',
      'Gestión de equipos',
    )
    .addTag(
      'Grupos',
      'Gestión de grupos',
    )
    .addTag(
      'Sorteo',
      'Sorteos automáticos',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 5000;
  await app.listen(port);
  console.log(`Servidor ejecutando en http://localhost:${port}`);
  console.log(`Documentación en http://localhost:${port}/api/docs`);
}
bootstrap();

