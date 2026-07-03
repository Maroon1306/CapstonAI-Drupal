import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
  @Get('/health')
  @ApiOperation({ summary: 'Check the application status' })
  check() {
    console.log('🚀 Health check');
    return { status: 'ok', timestamp: new Date() };
  }
}
