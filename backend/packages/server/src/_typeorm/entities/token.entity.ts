import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { License } from './license.entity';

@Entity('token_history')
export class TokenHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'consumed_title',
    type: 'float',
    nullable: false,
  })
  consumed_title: number;

  @Column({
    name: 'consumed_description',
    type: 'float',
    nullable: false,
  })
  consumed_description: number;

  @Column({
    name: 'consumed_keywords',
    type: 'float',
    nullable: false,
  })
  consumed_keywords: number;

  @Column({
    name: 'consumed_alt',
    type: 'float',
    nullable: false,
  })
  consumed_alt: number;

  @Column({
    name: 'consumed_webp',
    type: 'float',
    nullable: false,
  })
  consumed_webp: number;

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

  @ManyToOne(() => License, (license) => license.id)
  @JoinColumn({ name: 'license_id' })
  license: License;
}
