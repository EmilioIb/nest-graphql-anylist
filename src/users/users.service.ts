import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity';
import { SignupInput } from '../auth/dto/inputs/signup.input';
import { ValidRoles } from '../auth/enums/valid-roles.enum';
import { UpdateUserInput } from './dto/update-user.input';
import { SearchArgs } from '../common/dto/args';
import { PaginationArgs } from '../common/dto/args/pagination.args';

@Injectable()
export class UsersService {
  private logger = new Logger('UsersService');

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(signUpInput: SignupInput): Promise<User> {
    try {
      const newUser = this.usersRepository.create({
        ...signUpInput,
        password: bcrypt.hashSync(signUpInput.password, 10),
      });

      return await this.usersRepository.save(newUser);
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async findAll(
    roles: ValidRoles[],
    paginationArgs: PaginationArgs,
    searchArgs: SearchArgs,
  ): Promise<User[]> {
    const { limit, offset } = paginationArgs;
    const { search } = searchArgs;

    const queryBuilder = this.usersRepository
      .createQueryBuilder()
      .take(limit === null ? 10 : limit)
      .skip(offset === null ? 0 : offset);

    if (roles.length)
      queryBuilder.andWhere('ARRAY[roles] && ARRAY[:...rolesParam]', {
        rolesParam: roles,
      });

    if (search)
      queryBuilder.andWhere(`"fullName" ilike :name`, { name: `%${search}%` });

    return queryBuilder.getMany();
  }

  async findOneById(id: string): Promise<User> {
    try {
      return await this.usersRepository.findOneByOrFail({ id });
    } catch (error) {
      throw new NotFoundException(`user with ID "${id}" not found`);
    }
  }

  async findOneByEmail(email: string): Promise<User> {
    try {
      return await this.usersRepository.findOneByOrFail({ email });
    } catch (error) {
      throw new NotFoundException(`${email} not found`);
    }
  }

  async block(id: string, adminUser: User): Promise<User> {
    const userToBlock = await this.findOneById(id);

    userToBlock.isActive = false;
    userToBlock.lastUpdateBy = adminUser;

    return await this.usersRepository.save(userToBlock);
  }

  async update(
    id: string,
    updateUserInput: UpdateUserInput,
    updateBy: User,
  ): Promise<User> {
    try {
      const user = await this.findOneById(id);

      const password = updateUserInput.password
        ? bcrypt.hashSync(updateUserInput.password, 10)
        : user.password;

      const userToUpdate = await this.usersRepository.preload({
        ...user,
        ...updateUserInput,
        id: id,
        password: password,
        lastUpdateBy: updateBy,
      });

      return await this.usersRepository.save(userToUpdate!);
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  private handleDBErrors(error: any): never {
    if (error.code === '23505')
      throw new BadRequestException(error.detail.replace('Key', ''));

    if (error.status === 404) throw error;

    console.log(error);

    this.logger.error(error.message || error);
    throw new InternalServerErrorException(
      'Something were wrong. Please check server logs',
    );
  }
}
