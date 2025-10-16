import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import Reservation from './reservation.entity';
import { Product } from '../products/product.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import {
  NotEnoughStockError,
  ProductExpiredError,
  ProductNotFoundError,
} from './reservations.errors';
import { findExpiring } from '../utils/findExpiring';
import { KafkaPublisher } from './events/kafka.publisher';

@Injectable()
export class ReservationsService {
  private readonly logger = new Logger('ReservationsService');

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Reservation) private readonly reservationRepo: Repository<Reservation>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    private readonly kafkaPublisher: KafkaPublisher, // ⬅️ inject
  ) {}

  async getById(id: string) {
    return this.reservationRepo.findOne({ where: { id } });
  }


  async reserve(input: CreateReservationDto) {
    const { productId, quantity } = input;
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const updateRes = await qr.manager
        .createQueryBuilder()
        .update(Product)
        .set({ stock: () => 'stock - :qty' })
        .where('id = :pid', { pid: productId })
        .andWhere('stock >= :qty', { qty: quantity })
        .andWhere('(expiryDate IS NULL OR expiryDate > NOW())')
        .returning('*')
        .execute();

      if (updateRes.affected === 0) {
        const prod = await qr.manager.findOne(Product, { where: { id: productId } });
        if (!prod) throw new ProductNotFoundError();
        if (prod.expiryDate && prod.expiryDate <= new Date()) throw new ProductExpiredError();
        throw new NotEnoughStockError();
      }

      const reservation = qr.manager.create(Reservation, { productId, quantity });
      const saved = await qr.manager.save(reservation);

      await qr.commitTransaction();


      try {
        await this.kafkaPublisher.publishReservationCreated({
          reservationId: saved.id,
          productId,
          quantity,
          timestamp: saved.createdAt.toISOString(),
        });
      } catch (pubErr) {

        this.logger.error(`Kafka publish failed: ${String(pubErr)}`);
      }

      return saved;
    } catch (e) {
      await qr.rollbackTransaction();
      throw e;
    } finally {
      await qr.release();
    }
  }

  async findExpiringProducts(days: number = 7): Promise<Product[]> {
    const products = await this.productRepo.find({ select: ['id', 'expiryDate', 'stock'] });
    const expiringIds = findExpiring(products.map((p) => ({ id: p.id, expiry: p.expiryDate?.toISOString() || '', stock: p.stock })), days);

    if (expiringIds.length === 0) return [];

    const expiringProducts = await this.productRepo.findByIds(expiringIds);
    return expiringProducts;
  }

}
