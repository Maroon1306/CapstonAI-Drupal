import { IsNotEmpty } from 'class-validator';

export class BoostMetaDto {
  @IsNotEmpty()
  idCustomer: string;

  @IsNotEmpty()
  idPage: number;

  @IsNotEmpty()
  url: string;

  @IsNotEmpty()
  lang: string;
}
