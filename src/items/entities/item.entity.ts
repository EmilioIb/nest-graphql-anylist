import { ObjectType, Field, ID, Float } from '@nestjs/graphql';
import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from 'src/users/entities/user.entity';

@Entity({ name: 'items' })
@ObjectType()
export class Item {
  @PrimaryGeneratedColumn('uuid')
  @Field(() => ID)
  id: string;

  @Column({ type: 'varchar', length: 250 })
  @Field(() => String)
  name: string;

  // @Column({ type: 'float4' })
  // @Field(() => Float)
  // quantity: number;

  @Column({ name: 'quantity_units', nullable: true })
  @Field(() => String, { nullable: true })
  quantityUnits?: string;

  @ManyToOne(() => User, (user) => user.items, { nullable: false, eager: true })
  @Index('userId-index')
  @Field(() => User)
  user: User;
}
