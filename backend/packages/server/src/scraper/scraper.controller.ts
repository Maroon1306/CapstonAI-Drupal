import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ScraperService } from './scraper.service';
import { Data } from 'src/interfaces/data';
import { getContentByUrl } from 'src/utils/boost';
import { ScraperTitleService } from './scraper-title.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller('scraper')
export class ScraperController {
  constructor(
    private readonly scraperService: ScraperService,
    private scraperTitleService: ScraperTitleService,
  ) {}

  @Post('/meta/title/single')
  @ApiOperation({ summary: 'Boost a meta title' })
  async generateMetaTitle(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      currentTitle: string;
      url: string;
    },
  ): Promise<Data> {
    return this.scraperTitleService.verifyOrGenerateMetaTitle(data);
  }

  @Post('/meta/description/single')
  @ApiOperation({ summary: 'Boost a meta description' })
  async generateMetaDescription(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      currentDescription: string;
      url: string;
    },
  ): Promise<Data> {
    // return this.scraperService.verifyOrGenerateMetaDescription(data);
    return this.scraperService.verifyOrGenerateMetaDescriptionTest(data);
  }

  @Post('/meta/keyword/single')
  @ApiOperation({ summary: 'Boost a meta keyword' })
  async generateMetaKeyword(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      currentKeyword: string;
      url: string;
    },
  ): Promise<Data> {
    // return this.scraperService.verifyOrGenerateMetaKeyword(data);
    return this.scraperService.verifyOrGenerateMetaKeywordTest(data);
  }

  @Post('/meta/title/multiple')
  @ApiOperation({ summary: 'Boost multiple meta titles' })
  async generateMetaTitles(
    @Body()
    data: {
      pluginId: string;
      pages: {
        idPage: number;
        currentTitle: string;
        url: string;
      }[];
    },
  ): Promise<Data> {
    return this.scraperTitleService.verifyOrGenerateMetaTitles(
      data.pluginId,
      data.pages,
    );
  }

  @Post('/meta/description/multiple')
  @ApiOperation({ summary: 'Boost multiple meta descriptions' })
  async generateMetaDescriptions(
    @Body()
    data: {
      pluginId: string;
      pages: {
        idPage: number;
        currentDescription: string;
        url: string;
      }[];
    },
  ): Promise<Data> {
    // return this.scraperService.verifyOrGenerateMetaDescriptions(
    //   data.pluginId,
    //   data.pages,
    // );
    return this.scraperService.verifyOrGenerateMetaDescriptionsTest(
      data.pluginId,
      data.pages,
    );
  }

  @Post('/meta/keyword/multiple')
  @ApiOperation({ summary: 'Boost multiple meta keywords' })
  async generateMetaKeywords(
    @Body()
    data: {
      pluginId: string;
      pages: {
        idPage: number;
        currentKeyword: string;
        url: string;
      }[];
    },
  ): Promise<Data> {
    // return this.scraperService.verifyOrGenerateMetaKeywords(
    //   data.pluginId,
    //   data.pages,
    // );
    return this.scraperService.verifyOrGenerateMetaKeywordsTest(
      data.pluginId,
      data.pages,
    );
  }

  @Get('/count')
  @ApiOperation({
    summary: 'Count the number of boosts for each meta type and alt',
  })
  countsCustomer(): Promise<any> {
    return this.scraperService.countMetaBoosted();
  }

  @Get('/titles')
  @ApiOperation({ summary: 'List all boosted meta titles' })
  metaTitles(@Query('search') search?: string): Promise<Data> {
    return this.scraperService.getAllMetaTitles(search);
  }

  @Get('/descriptions')
  @ApiOperation({ summary: 'List all boosted meta descriptions' })
  metaDescriptions(@Query('search') search?: string): Promise<Data> {
    return this.scraperService.getAllMetaDescriptions(search);
  }

  @Get('/keywords')
  @ApiOperation({
    summary: 'List all boosted meta keywords',
  })
  metaKeywords(@Query('search') search?: string): Promise<Data> {
    return this.scraperService.getAllMetaKeywords(search);
  }

  @Get('/content')
  @ApiOperation({ summary: 'Retrieve the content of a web page' })
  getContentByUrl(@Query() payload: any): Promise<any> {
    console.log(payload);
    return getContentByUrl(payload.url);
  }

  @Post('/meta/title/suggested')
  @ApiOperation({ summary: 'Suggest meta titles' })
  async suggestedMetaTitle(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
    },
  ): Promise<Data> {
    return this.scraperTitleService.suggestedMetaTitle(data);
  }

  @Post('/meta/description/suggested')
  @ApiOperation({ summary: 'Suggest meta descriptions' })
  async suggestedMetaDescription(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
    },
  ): Promise<Data> {
    return this.scraperService.suggestedMetaDescription(data);
  }

  @Post('/meta/keyword/suggested')
  @ApiOperation({ summary: 'Suggest meta keywords' })
  async suggestedMetaKeyword(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
    },
  ): Promise<Data> {
    return this.scraperService.suggestedMetaKeywordTest(data);
  }

  @Post('/meta/title/update')
  @ApiOperation({ summary: 'Update a meta title' })
  async updateMetaTitle(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
      title: string;
    },
  ): Promise<Data> {
    return this.scraperService.updateMetaTitle(data);
  }

  @Post('/meta/description/update')
  @ApiOperation({ summary: 'Update a meta description' })
  async updateMetaDescription(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
      description: string;
    },
  ): Promise<Data> {
    return this.scraperService.updateMetaDescription(data);
  }

  @Post('/meta/keyword/update')
  @ApiOperation({ summary: 'Update a meta keyword' })
  async updateMetaKeyword(
    @Body()
    data: {
      pluginId: string;
      idPage: number;
      url: string;
      keyword: string;
    },
  ): Promise<Data> {
    return this.scraperService.updateMetaKeyword(data);
  }

  @Post('/gatekeeper/llms')
  @ApiOperation({ summary: 'Gatekeeper LLMS' })
  async gatekeeper(
    @Body()
    data: {
      pluginId: string;
      nbPages: number;
    },
  ): Promise<Data> {
    return this.scraperService.generateLLMS(data);
  }
}
