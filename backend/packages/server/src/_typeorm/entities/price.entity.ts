import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { TypeProduct } from '../migrations/1753817439009-prices-products';

@Entity('prices')
export class Price {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'product_id',
    type: 'uuid',
    nullable: false,
  })
  productId: string;

  @Column({
    name: 'stripe_price_id',
    type: 'varchar',
    length: '255',
    nullable: false,
    unique: true,
  })
  stripePriceId: string;

  @Column({
    name: 'unit_amount',
    type: 'float',
    nullable: false,
  })
  unitAmount: number;

  @Column({
    name: 'token',
    type: 'float',
    nullable: false,
  })
  token: number;

  @Column({
    name: 'currency',
    type: 'varchar',
    length: '5',
    nullable: false,
  })
  currency: string;

  @Column({
    name: 'type',
    type: 'enum',
    enumName: 'TypeProduct',
    enum: [TypeProduct.one_time, TypeProduct.recurring],
    nullable: false,
  })
  type: TypeProduct;

  @Column({
    name: 'interval',
    type: 'varchar',
    length: '255',
    nullable: true,
  })
  interval: string;

  @Column({
    name: 'is_active',
    type: 'boolean',
    nullable: false,
    default: true,
  })
  isActive: boolean;

  @Column({
    name: 'payment_link_url',
    type: 'varchar',
    nullable: true,
  })
  paymentLinkUrl: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    nullable: false,
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    nullable: false,
  })
  updatedAt: Date;

  @ManyToOne(() => Product, (product) => product.id)
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
