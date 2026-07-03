import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerType } from '../_typeorm/migrations/1743281079737-customers';
import { Data } from '../interfaces/data';
import { ApiOperation, ApiParam } from '@nestjs/swagger';
import { ActiveCustomerDto } from './dto/active-customer.dto';
import { ActivateLicenseDto } from './dto/activate-license.dto';

@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiOperation({ summary: 'Install / Activate the plugin on a site' })
  createCustomer(@Body() data: ActiveCustomerDto): Promise<Data> {
    return this.customerService.createCustomer(data);
  }

  @Put('/active/:id')
  @ApiOperation({ summary: 'Activate the plugin on a site' })
  @ApiParam({ name: 'id', description: 'Identifiant du plugin' })
  activeCustomer(
    @Param('id') id: string,
    @Body() data: ActiveCustomerDto,
  ): Promise<Data> {
    return this.customerService.updateStatusCustomer(
      id,
      CustomerType.active,
      data,
    );
  }

  @Put('/inactive/:id')
  @ApiOperation({ summary: 'Disable the plugin for a site' })
  @ApiParam({ name: 'id', description: 'Identifiant du plugin' })
  inactiveCustomer(@Param('id') id: string): Promise<Data> {
    return this.customerService.updateStatusCustomer(id, CustomerType.inactive);
  }

  @Put('/uninstall/:id')
  @ApiOperation({ summary: 'Uninstall the plugin from a site' })
  @ApiParam({ name: 'id', description: 'Identifiant du plugin' })
  uninstalledCustomer(@Param('id') id: string): Promise<Data> {
    return this.customerService.updateStatusCustomer(
      id,
      CustomerType.uninstalled,
    );
  }

  @Get('/count')
  @ApiOperation({ summary: 'Count the number of installed plugins' })
  countsCustomer(): Promise<any> {
    return this.customerService.countsCustomer();
  }

  @Get('/active')
  @ApiOperation({ summary: 'List active plugins' })
  activeCustomers(): Promise<any> {
    return this.customerService.activeCustomers();
  }

  @Get('/inactive')
  @ApiOperation({ summary: 'List inactive plugins' })
  inactiveCustomers(): Promise<any> {
    return this.customerService.inactiveCustomers();
  }

  @Get('/uninstalled')
  @ApiOperation({ summary: 'List uninstalled plugins' })
  unistalledCustomers(): Promise<any> {
    return this.customerService.uninstalledCustomers();
  }

  @Get('/all')
  @ApiOperation({ summary: 'List all plugins' })
  allCustomers(): Promise<any> {
    return this.customerService.getAllCustomers();
  }

  @Get('/check/:pluginId')
  @ApiOperation({ summary: 'Check a plugin in the database' })
  @ApiParam({ name: 'pluginId', description: 'Identifiant du plugin' })
  checkPluginId(@Param('pluginId') pluginId: string): Promise<Data> {
    return this.customerService.checkPlugin(pluginId);
  }

  @Put('/allowed/:id')
  @ApiOperation({ summary: 'Allow or block a plugin by admin' })
  @ApiParam({ name: 'id', description: 'Identifiant du plugin' })
  allowedCustomer(@Param('id') id: string): Promise<Data> {
    return this.customerService.blockedOrUnblockedPlugin(id);
  }

  @Put('/activate-license')
  @ApiOperation({
    summary: 'Activate the license key of a plugin subscription',
  })
  activateLicense(
    @Body()
    data: ActivateLicenseDto,
  ): Promise<Data> {
    return this.customerService.activateLicense(data);
  }

  /*@Put('/decrement-token/:pluginId')
  @ApiOperation({
    summary: 'Decrement test',
  })
  decrementTitle(@Param('pluginId') pluginId: string): Promise<Data> {
    const metaType = "title";
    return this.customerService.decrementTokens(pluginId, metaType);
  }*/
}
