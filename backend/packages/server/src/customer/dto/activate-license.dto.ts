import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class ActivateLicenseDto {
  @ApiProperty({ description: 'The client’s site to install the plugin' })
  @IsNotEmpty()
  pluginId: string;

  @ApiProperty({ description: 'The description of the client’s site' })
  @IsNotEmpty()
  licenseKey: string;
}
