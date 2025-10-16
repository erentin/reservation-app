import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  async findAll(): Promise<Product[]> {
    return this.repo.find({ order: { expiryDate: 'ASC' } });
  }

  async create(payload: CreateProductDto): Promise<Product> {
    const data: DeepPartial<Product> = {
      name: payload.name,
      stock: payload.stock,
      expiryDate: payload.expiryDate ? new Date(payload.expiryDate) : null,
    };
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }
}
