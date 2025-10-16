import { Entity, Column, PrimaryGeneratedColumn, Index, Check } from 'typeorm';

@Entity({ name: 'products' })
@Check('CHK_products_stock_nonnegative', '"stock" >= 0')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text')
  name!: string;

  @Index()
  @Column('int', { default: 0 })
  stock!: number;

  @Index()
  @Column('timestamptz', { nullable: true })
  expiryDate!: Date | null;
}
