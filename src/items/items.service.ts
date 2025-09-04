import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateItemInput, UpdateItemInput } from './dto/inputs';
import { Item } from './entities/item.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
  ) {}

  async create(createItemInput: CreateItemInput): Promise<Item> {
    const newItem = this.itemsRepository.create(createItemInput);
    await this.itemsRepository.save(newItem);
    return newItem;
  }

  async findAll(): Promise<Item[]> {
    return this.itemsRepository.find({});
  }

  async findOne(id: string): Promise<Item> {
    const item = await this.itemsRepository.findOneBy({ id });

    if (!item) throw new NotFoundException(`Item with id "${id}" not found`);

    return item;
  }

  async update(id: string, updateItemInput: UpdateItemInput): Promise<Item> {
    const itemDb = await this.findOne(id);

    const itemUpdated = {
      ...itemDb,
      ...updateItemInput,
    };

    return this.itemsRepository.save(itemUpdated);
  }

  async remove(id: string): Promise<Item> {
    const itemToDelete = await this.findOne(id);
    await this.itemsRepository.remove(itemToDelete);
    return { ...itemToDelete, id };
  }
}
