import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateAccountDto {
  @ApiProperty({ description: 'The customer ID in stripe' })
  @IsNotEmpty()
  stripeAccountId: string;

  @ApiProperty({ description: 'The customer ID in the database' })
  @IsNotEmpty()
  customerId: string;
}
