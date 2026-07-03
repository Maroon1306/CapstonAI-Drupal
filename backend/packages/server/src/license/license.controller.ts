import { Controller, Post, Body, Get, Query, Put, Param } from '@nestjs/common';
import { LicenseService } from './license.service';
import { ApiOperation } from '@nestjs/swagger';
import { Data } from 'src/interfaces/data';

interface AddToken {
  tokens: number;
}

@Controller('license')
export class LicenseController {
  constructor(private readonly licenseService: LicenseService) {}
  
  @Get('/list')
  @ApiOperation({ summary: 'List all licenses' })
  licenses(@Query('search') search: string, @Query('status') status: string): Promise<Data> {
    return this.licenseService.getAllLicenses(search, status);
  }

  @Put('/reset/:id')
  @ApiOperation({ summary: 'Reset a license' })
  async resetLicense(@Param('id') id: string): Promise<Data> {
    return this.licenseService.resetLicense(id);
  }

  @Put('/toggle-status/:id')
  @ApiOperation({ summary: 'Toggle a license status' })
  async toggleStatusLicense(@Param('id') id: string): Promise<Data> {
    return this.licenseService.toggleStatusLicense(id);
  }

  @Post('/add-token/:id')
  @ApiOperation({ summary: 'Activate a license' })
  async addToken(@Param('id') id: string, @Body() data: AddToken): Promise<Data> {
    return this.licenseService.addTokens(id, data.tokens);
  }
}
