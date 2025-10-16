import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ReservationsService } from './reservation.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import {
  NotEnoughStockError,
  ProductExpiredError,
  ProductNotFoundError,
} from './reservations.errors';

@Controller()
export class ReservationsController {
  constructor(private readonly service: ReservationsService) {}

  @Post('reserve')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async reserve(@Body() dto: CreateReservationDto) {
    try {
      return await this.service.reserve(dto);
    } catch (err) {
      if (err instanceof NotEnoughStockError) {
        throw new BadRequestException({ error: err.message });
      }
      if (err instanceof ProductExpiredError) {
        throw new BadRequestException({ error: err.message });
      }
      if (err instanceof ProductNotFoundError) {
        throw new NotFoundException({ error: err.message });
      }
      throw err;
    }
  }

  @Get('reservations/:id')
  async getById(@Param('id') id: string) {
    const doc = await this.service.getById(id);
    if (!doc) throw new NotFoundException({ error: 'Reservation not found' });
    return doc;
  }

  @Get('find-expiring-products/:days')
  async findExpiringProducts(@Param('days') days: number = 7) {
    return this.service.findExpiringProducts(days);
  }
}
