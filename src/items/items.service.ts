import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { Item } from './entities/item.entity';
import { User } from 'src/users/entities/user.entity';

import { CreateItemInput, UpdateItemInput } from './dto/inputs';
import { PaginationArgs, SearchArgs } from '../common/dto/args';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
  ) {}

  async create(createItemInput: CreateItemInput, user: User): Promise<Item> {
    const newItem = this.itemsRepository.create({ ...createItemInput, user });
    return await this.itemsRepository.save(newItem);
  }

  async findAll(
    user: User,
    paginationArgs: PaginationArgs,
    searchArgs: SearchArgs,
  ): Promise<Item[]> {
    const { limit, offset } = paginationArgs;
    const { search } = searchArgs;

    const queryBuilder = this.itemsRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.user', 'user')
      .take(limit === null ? 10 : limit)
      .skip(offset === null ? 0 : offset)
      .where(`item.user_id = :userId`, { userId: user.id });

    if (search)
      queryBuilder.andWhere(`item.name ilike :name`, { name: `%${search}%` });

    return queryBuilder.getMany();

    // return this.itemsRepository.find({
    //   take: limit,
    //   skip: offset,
    //   // order: {
    //   //   name: 'ASC',
    //   // },
    //   where: {
    //     user: { id: user.id },
    //     name: ILike(`%${search}%`),
    //   },
    // });
  }

  async findOne(id: string, user: User): Promise<Item> {
    const item = await this.itemsRepository.findOneBy({
      id,
      user: { id: user.id },
    });

    if (!item) throw new NotFoundException(`Item with id "${id}" not found`);

    return item;
  }

  async update(
    id: string,
    updateItemInput: UpdateItemInput,
    user: User,
  ): Promise<Item> {
    const itemDb = await this.findOne(id, user);

    const itemUpdated = {
      ...itemDb,
      ...updateItemInput,
    };

    return this.itemsRepository.save(itemUpdated);
  }

  async remove(id: string, user: User): Promise<Item> {
    const itemToDelete = await this.findOne(id, user);
    await this.itemsRepository.remove(itemToDelete);
    return { ...itemToDelete, id };
  }

  async itemCountByUser(user: User): Promise<number> {
    return this.itemsRepository.count({ where: { user: { id: user.id } } });
  }
}
