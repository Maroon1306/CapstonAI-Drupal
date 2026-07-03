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

@Entity('alt_image')
export class AltImage {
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
    name: 'old_alt_image',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  oldAltImage: string;

  @Column({
    name: 'new_alt_image',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  newAltImage: string;

  @Column({
    name: 'image_url',
    type: 'text',
    nullable: false,
  })
  imageUrl: string;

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
