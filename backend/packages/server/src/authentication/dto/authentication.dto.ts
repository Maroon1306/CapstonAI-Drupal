import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class AuthenticationDto {
  @ApiProperty({ description: 'The admin user’s email' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'The password for the user admin' })
  @IsNotEmpty()
  password: string;
}
