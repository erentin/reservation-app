// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from './health/health.module';
import { ProductModule } from './products/product.module'; 
import { ReservationsModule } from './reservations/reservation.module';
import { ProductSeeder } from './seeds/seed';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV !== 'production', 
      ssl: process.env.DB_SSL === '1' ? { rejectUnauthorized: false } : false,
    }),

    HealthModule,
    ProductModule,
    ReservationsModule
  ],

  providers: [ProductSeeder],
})
export class AppModule { }
