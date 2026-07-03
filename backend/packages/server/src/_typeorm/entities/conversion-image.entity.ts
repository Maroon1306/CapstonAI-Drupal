import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Customer } from './customer.entity';

@Entity('conversion_image')
export class ConversionImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'id_page',
    type: 'bigint',
    nullable: false,
    unique: false,
  })
  idPage: number;

  @Column({
    name: 'id_image',
    type: 'bigint',
    nullable: false,
    unique: false,
  })
  idImage: number;

  @Column({
    name: 'old_path',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  oldPath: string;

  @Column({
    name: 'new_path',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  newPath: string;

  @Column({
    name: 'id_customer',
    type: 'uuid',
    nullable: false,
  })
  idCustomer: string;

  @Column({
    name: 'url_page',
    type: 'varchar',
    length: '255',
    nullable: true,
  })
  urlPage: string;

  @Column({
    name: 'original_size',
    type: 'float',
    nullable: true,
  })
  originalSize: number;

  @Column({
    name: 'compressed_size',
    type: 'float',
    nullable: true,
  })
  compressedSize: number;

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

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'id_customer', referencedColumnName: 'id' })
  customer: Customer;
}
