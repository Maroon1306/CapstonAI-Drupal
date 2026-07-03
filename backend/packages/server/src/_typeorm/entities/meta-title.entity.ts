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

@Entity('meta_title')
export class MetaTitle {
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
    name: 'old_title',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  oldTitle: string;

  @Column({
    name: 'new_title',
    type: 'varchar',
    length: '255',
    nullable: true,
    unique: false,
  })
  newTitle: string;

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
