# Skill: connect_database
Description: Configura e integra la conexión con base de datos PostgreSQL usando TypeORM en NestJS.

## Paso a paso / Instrucciones

1. **Instalación de Dependencias**:
   Instala TypeORM, el driver de PostgreSQL (`pg`) y el módulo de configuración de NestJS:
   ```bash
   npm install @nestjs/typeorm typeorm pg @nestjs/config class-validator class-transformer
   ```

2. **Configuración de Variables de Entorno**:
   Crea un archivo `.env` en la raíz del proyecto backend:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_DATABASE=barberia
   ```

3. **Importación en `AppModule`**:
   Importa `ConfigModule` y `TypeOrmModule` en `src/app.module.ts`:
   ```typescript
   import { Module } from '@nestjs/common';
   import { ConfigModule, ConfigService } from '@nestjs/config';
   import { TypeOrmModule } from '@nestjs/typeorm';

   @Module({
     imports: [
       ConfigModule.forRoot({
         isGlobal: true,
         envFilePath: '.env',
       }),
       TypeOrmModule.forRootAsync({
         imports: [ConfigModule],
         inject: [ConfigService],
         useFactory: (configService: ConfigService) => ({
           type: 'postgres',
           host: configService.get<string>('DB_HOST'),
           port: configService.get<number>('DB_PORT'),
           username: configService.get<string>('DB_USERNAME'),
           password: configService.get<string>('DB_PASSWORD'),
           database: configService.get<string>('DB_DATABASE'),
           autoLoadEntities: true,
           synchronize: true, // ¡Desactivar en producción!
         }),
       }),
     ],
   })
   export class AppModule {}
   ```

4. **Registro de Entidades en Módulos**:
   Para cada entidad, regístrala en su respectivo módulo usando `TypeOrmModule.forFeature([Entity])`:
   ```typescript
   import { TypeOrmModule } from '@nestjs/typeorm';
   import { Appointment } from './entities/appointment.entity';

   @Module({
     imports: [TypeOrmModule.forFeature([Appointment])],
     controllers: [AppointmentsController],
     providers: [AppointmentsService],
     exports: [AppointmentsService],
   })
   export class AppointmentsModule {}
   ```
