import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { AppType } from 'src/_typeorm/migrations/1770207713222-add-app-type-columns-customers';

export class ActiveCustomerDto {
  @ApiProperty({ description: 'The client’s site to install the plugin' })
  @IsNotEmpty()
  siteUrl: string;

  @ApiProperty({ description: 'The description of the client’s site' })
  siteDescription: string;

  @ApiProperty({ description: 'The type of plugin' })
  isFreemium: boolean;

  @ApiProperty({
    description: 'Application type',
    enum: AppType,
    required: false,
    example: AppType.wordpress,
  })
  @IsOptional()
  @IsEnum(AppType)
  appType?: AppType;
}
