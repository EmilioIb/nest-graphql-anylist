import { InputType, Field } from '@nestjs/graphql';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { ValidRoles } from 'src/auth/enums/valid-roles.enum';

@InputType()
export class CreateUserInput {
  @Field(() => String)
  @IsString()
  @IsEmail()
  email: string;

  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @Field(() => String)
  @IsString()
  @IsStrongPassword()
  password: string;

  @Field(() => [ValidRoles])
  @IsArray()
  @ArrayMinSize(1)
  roles?: ValidRoles[];

  @Field(() => Boolean)
  @IsBoolean()
  isActive?: boolean;
}
