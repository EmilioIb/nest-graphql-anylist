import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { List } from './entities/list.entity';
import { User } from '../users/entities/user.entity';
import { CreateListInput, UpdateListInput } from './dto';
import { PaginationArgs, SearchArgs } from '../common/dto/args';

@Injectable()
export class ListsService {
  private logger = new Logger('ListsService');

  constructor(
    @InjectRepository(List)
    private readonly listsRepository: Repository<List>,
  ) {}

  async create(createListInput: CreateListInput, user: User): Promise<List> {
    const newList = this.listsRepository.create({
      ...createListInput,
      user,
    });
    return await this.listsRepository.save(newList);
  }

  async findAll(
    user: User,
    paginationArgs: PaginationArgs,
    searchArgs: SearchArgs,
  ): Promise<List[]> {
    const { limit, offset } = paginationArgs;
    const { search } = searchArgs;

    const queyBuilder = this.listsRepository
      .createQueryBuilder('list')
      .leftJoinAndSelect('list.user', 'user')
      .take(limit === null ? 10 : limit)
      .skip(offset === null ? 0 : offset)
      .where(`list.user_id = :userId`, { userId: user.id });

    if (search)
      queyBuilder.andWhere(`list.name ilike :name`, { name: `%${search}%` });

    return queyBuilder.getMany();
  }

  async findOne(id: string, user: User): Promise<List> {
    const list = await this.listsRepository.findOneBy({
      id,
      user: { id: user.id },
    });

    if (!list) throw new NotFoundException(`List with id "${id}" not found`);

    return list;
  }

  async update(
    id: string,
    updateListInput: UpdateListInput,
    user: User,
  ): Promise<List> {
    try {
      const listDb = await this.findOne(id, user);

      const listUpdated = {
        ...listDb,
        ...updateListInput,
      };

      return await this.listsRepository.save(listUpdated);
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async remove(id: string, user: User): Promise<List> {
    const listToDelete = await this.findOne(id, user);
    await this.listsRepository.remove(listToDelete);
    return { ...listToDelete, id };
  }

  async listCountByUser(user: User): Promise<number> {
    return this.listsRepository.count({ where: { user: { id: user.id } } });
  }

  private handleDBErrors(error: any): never {
    if (error.code === '23502')
      throw new BadRequestException(error.detail.replace('Key', ''));

    this.logger.error(error.message || error);
    throw new InternalServerErrorException(
      'Something were wrong. Please check server logs',
    );
  }
}
