import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn,
} from 'typeorm';
import { Product} from '../products/product.entity'; 

@Entity({ name: 'reservations' })
export default class Reservation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column('uuid')
  productId!: string;

  @Column('int')
  quantity!: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  // İstersen ilişki de kur (FK products.id)
  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'productId', referencedColumnName: 'id' })
  product?: Product;
}
