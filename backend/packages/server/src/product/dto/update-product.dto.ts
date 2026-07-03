import { IsNotEmpty } from 'class-validator';

export class UpdateProductDto {
  @IsNotEmpty()
  id: string;

  cardData?: string;

  name?: string;

  description?: string;
}
