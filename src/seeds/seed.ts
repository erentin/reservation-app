import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { productsss } from './data/products';

@Injectable()
export class ProductSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(ProductSeeder.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async onApplicationBootstrap() {
    try {
      const count = await this.productRepo.count();

      if (count > 0) {
        this.logger.log(`Skipping product seed: ${count} records already exist.`);
        return;
      }

      await this.productRepo.save(productsss);

      this.logger.log(`✅ Seeded ${productsss.length} products successfully.`);
    } catch (err) {
      this.logger.error('❌ Product seeding failed:', err);
    }
  }
}
