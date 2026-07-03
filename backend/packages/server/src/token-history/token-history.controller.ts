import { Controller, Get, Param } from '@nestjs/common';
import { TokenHistoryService } from './token-history.service';
import { ApiOperation } from '@nestjs/swagger';
import { Data } from 'src/interfaces/data';

@Controller('token-history')
export class TokenHistoryController {
  constructor(private readonly tokenHistoryService: TokenHistoryService) {}

  @Get('/list/:licenseId')
  @ApiOperation({ summary: 'List all licenses' })
  getByLicenseId(@Param('licenseId') licenseId: string): Promise<Data> {
    return this.tokenHistoryService.getTokenHistoryByLicenseId(licenseId);
  }
}
