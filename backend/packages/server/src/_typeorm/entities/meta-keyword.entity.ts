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

@Entity('meta_keyword')
export class MetaKeyword {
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
    name: 'old_keyword',
    type: 'text',
    nullable: true,
    unique: false,
  })
  oldKeyword: string;

  @Column({
    name: 'new_keyword',
    type: 'text',
    nullable: true,
    unique: false,
  })
  newKeyword: string;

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
