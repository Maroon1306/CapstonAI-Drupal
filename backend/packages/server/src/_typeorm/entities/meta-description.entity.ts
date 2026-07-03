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

@Entity('meta_description')
export class MetaDescription {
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
    name: 'old_description',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  oldDescription: string;

  @Column({
    name: 'new_description',
    type: 'varchar',
    length: '160',
    nullable: true,
    unique: false,
  })
  newDescription: string;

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
