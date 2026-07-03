import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Delete,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ImageService } from './image.service';
import { Data } from 'src/interfaces/data';
import { ApiOperation } from '@nestjs/swagger';

@Controller('image')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post('/audit/single')
  @ApiOperation({ summary: 'Boost an alt image' })
  async auditImage(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      idImage: number;
      currentAlt: string;
      imageUrl: string;
      pageUrl: string;
    },
  ) {
    return await this.imageService.boostAltImage(data);
  }

  @Post('/audit/multiple')
  @ApiOperation({ summary: 'Boost multiple alt images' })
  async auditImages(
    @Body()
    body: {
      pluginId: string;
      images: {
        idPage: number;
        idImage: number;
        currentAlt: string;
        imageUrl: string;
        pageUrl: string;
      }[];
    },
  ) {
    return await this.imageService.auditImages(body.pluginId, body.images);
  }

  @Post('/converter/single')
  @ApiOperation({ summary: 'Convert a jpg image to webp' })
  async converterImageUrl(
    @Body()
    body: {
      pluginId: string;
      idPage: number;
      idImage: number;
      imageUrl: string;
      pageUrl: string;
    },
  ) {
    return this.imageService.converterImageJpgToWebp(body);
  }

  @Post('/converter/multiple')
  @ApiOperation({ summary: 'Convert multiple jpg images to webp' })
  async converterImagesUrl(
    @Body()
    body: {
      pluginId: string;
      data: {
        idPage: number;
        idImage: number;
        imageUrl: string;
        pageUrl: string;
      }[];
    },
  ) {
    return this.imageService.converterImagesJpgToWebp(body.pluginId, body.data);
  }

  @Get('/alt-images')
  @ApiOperation({ summary: 'List all boosted images' })
  async getAllAltImages(@Query('search') search?: string) {
    return this.imageService.getAllAltImages(search);
  }

  @Get('/alt-images/customer')
  @ApiOperation({ summary: 'List all images boosted by plugin' })
  async getAllAltImagesByCustomerId(@Query() payload: any) {
    return this.imageService.getAllAltImagesByCustomerId(payload.pluginId);
  }

  @Get('/alt-images/customer/image')
  @ApiOperation({ summary: 'Retrieve a boosted image' })
  async getAllAltImagesByCustomerIdAndImageId(@Query() payload: any) {
    return this.imageService.getAllAltImagesByCustomerIdAndImageId(
      payload.pluginId,
      payload.idImage,
    );
  }

  @Get('/converter-images/customer')
  @ApiOperation({
    summary: 'List all jpg images converted to webp by plugin',
  })
  async getAllConvertedImagesByCustomerId(@Query() payload: any) {
    return this.imageService.getAllConvertedImagesByCustomerId(
      payload.pluginId,
    );
  }

  @Get('/converter-images/customer/image')
  @ApiOperation({ summary: 'Recover an image converted to webp' })
  async getAllConvertedImagesByCustomerIdAndImageId(@Query() payload: any) {
    return this.imageService.getAllConvertedImagesByCustomerIdAndImageId(
      payload.pluginId,
      payload.idImage,
    );
  }

  @Delete('/cleanup')
  async cleanupFolder(@Query('path') path: string) {
    if (!path) {
      throw new HttpException(
        'Missing "path" query parameter',
        HttpStatus.BAD_REQUEST,
      );
    }

    const deletedFiles =
      await this.imageService.deleteFilesInUploadFolder(path);

    return {
      status: 'success',
      message: `Deleted ${deletedFiles.length} file(s) in uploads/${path}`,
      files: deletedFiles,
    };
  }

  @Get('/converted-webp')
  @ApiOperation({
    summary: 'List all images converted from jpg to webp',
  })
  async getAllConvertedImages(@Query('search') search?: string) {
    return this.imageService.getAllConvertedImages(search);
  }

  @Post('/suggested/alt-image')
  @ApiOperation({
    summary: 'Suggest alt images for a requested image',
  })
  async suggestedAltImage(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      idImage: number;
      imageUrl: string;
    },
  ) {
    return await this.imageService.suggestedAltImage(data);
  }

  @Post('/alt-image/update')
  @ApiOperation({
    summary: 'Update the image alt value of an image',
  })
  async updateAltImage(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
      idImage: number;
      imageUrl: string;
      altImage: string;
    },
  ): Promise<Data> {
    return this.imageService.updateAltImage(data);
  }
}
