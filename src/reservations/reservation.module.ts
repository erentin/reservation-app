import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservationsController } from './reservation.controller';
import { ReservationsService } from './reservation.service';
import Reservation from './reservation.entity';
import { Product } from '../products/product.entity';
import { KafkaPublisher } from './events/kafka.publisher';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation, Product]),
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService, KafkaPublisher],
  exports: [ReservationsService],
})
export class ReservationsModule {}
