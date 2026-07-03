import { Controller, Get } from '@nestjs/common';
import { ProductService } from './product.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'List all offers/products' })
  getAllProducts() {
    return this.productService.getProducts();
  }

  @Get('prices')
  @ApiOperation({ summary: 'List all existing offer prices' })
  getAllPrices() {
    return this.productService.getPrices();
  }
}
