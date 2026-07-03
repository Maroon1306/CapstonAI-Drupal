import { Injectable } from '@nestjs/common';
import { CustomerService } from '../customer/customer.service';
import { InjectRepository } from '@nestjs/typeorm';
import { MetaTitle } from '../_typeorm/entities';
import { Repository } from 'typeorm';
import { Data } from '../interfaces/data';
import {
  generateMetaTitlePrompt,
  suggestedMetaTitlePrompt,
  verifyAndGenerateMetaTitlePrompt,
} from 'src/prompts/meta-boost.prompts';
import {
  getContentByUrl,
  openAIService,
  sleep,
  testOpenAIKey,
} from 'src/utils/boost';
import { TokenHistoryService } from 'src/token-history/token-history.service';

@Injectable()
export class ScraperTitleService {
  constructor(
    @InjectRepository(MetaTitle)
    private metaTitleRepo: Repository<MetaTitle>,
    private readonly customerService: CustomerService,
    private readonly tokenHistoryService: TokenHistoryService,
  ) {}

  async countMetaTitleBoostedByPluginId(pluginId: string): Promise<number> {
    const metaTitles = await this.metaTitleRepo.count({
      where: {
        idCustomer: pluginId,
      },
    });

    return metaTitles;
  }

  async verifyOrGenerateMetaTitle(data: {
    pluginId: string;
    idPage: number;
    currentTitle: string;
    url: string;
  }): Promise<Data> {
    let consumed_title = 0;
    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      if (customer.data.isFreemium && customer.data.tokensTitle === 0) {
        return {
          status: 'error',
          message: 'Limite_alerte',
        };
      }

      let siteDescription = '';

      const summaryText = await getContentByUrl(data.url);

      if (customer.data.siteDescription && summaryText?.isHomepage) {
        siteDescription = `  ${customer.data.siteDescription}`;
      }

      const pageCustomer = await this.metaTitleRepo.findOne({
        where: { idCustomer: customer.data.id, idPage: data.idPage },
      });

      if (!summaryText) {
        return {
          status: 'error',
          message: 'Content_not_found',
        };
      }

      if (data.currentTitle.length > 40) {
        const prompt = verifyAndGenerateMetaTitlePrompt(
          summaryText.content,
          summaryText.language,
          data.currentTitle,
          summaryText.isHomepage,
          siteDescription,
        );

        const systemPrompt = `Tu es un expert SEO. Tu génères des meta titles efficaces et courts. Ne dépasse jamais 60 caractères.`;

        if (!customer.data.isFreemium && customer.data.tokens === 0) {
          return {
            status: 'error',
            message: 'Not_enough_tokens',
          };
        }

        const aiResponse = await openAIService(prompt, systemPrompt);

        if (aiResponse?.status === 'error') {
          return {
            status: 'error',
            message: 'Error_with_openai',
          };
        }

        const decrement = await this.customerService.decrementTokens(data.pluginId, 'title');
        if (decrement.status === 'success') {
          consumed_title += 1;
        }

        const isTitleValid = aiResponse.toLowerCase().includes('oui');

        if (pageCustomer) {
          await this.metaTitleRepo.save({
            ...pageCustomer,
            oldTitle: data.currentTitle,
            newTitle: !isTitleValid ? aiResponse : data.currentTitle,
            urlPage: data.url,
          });
        } else {
          await this.metaTitleRepo.save(
            this.metaTitleRepo.create({
              idPage: data.idPage,
              oldTitle: data.currentTitle,
              newTitle: !isTitleValid ? aiResponse : data.currentTitle,
              idCustomer: customer.data.id,
              urlPage: data.url,
            }),
          );
        }

        return {
          status: 'success',
          message: 'Meta_title_verified',
          data: {
            idPage: data.idPage,
            title: !isTitleValid ? aiResponse : data.currentTitle,
            content: summaryText.content,
          },
        };
      }

      const prompt = generateMetaTitlePrompt(
        summaryText.content,
        summaryText.language,
        summaryText.isHomepage,
        siteDescription,
      );

      const systemPrompt = `Tu es un expert SEO. Tu génères des meta titles efficaces et courts. Ne dépasse jamais 60 caractères.`;

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      const generatedTitle = await openAIService(prompt, systemPrompt);

      if (generatedTitle?.status === 'error') {
        return {
          status: 'error',
          message: 'Error_with_openai',
        };
      }

      const decrement = await this.customerService.decrementTokens(data.pluginId, 'title');
      if (decrement.status === 'success') {
        consumed_title += 1;
      }

      if (pageCustomer) {
        await this.metaTitleRepo.save({
          ...pageCustomer,
          oldTitle: data.currentTitle,
          newTitle: generatedTitle,
          urlPage: data.url,
        });
      } else {
        await this.metaTitleRepo.save(
          this.metaTitleRepo.create({
            idPage: data.idPage,
            oldTitle: data.currentTitle,
            newTitle: generatedTitle,
            idCustomer: customer.data.id,
            urlPage: data.url,
          }),
        );
      }
      

      if (consumed_title > 0) {
        await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
          consumed_title,
          consumed_description: 0,
          consumed_keywords: 0,
          consumed_alt: 0,
          consumed_webp: 0,
        });
      }

      return {
        status: 'success',
        message: 'Meta_title_generated',
        data: {
          idPage: data.idPage,
          title: generatedTitle,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_title_generated_failed',
      };
    }
  }

  async verifyOrGenerateMetaTitles(
    pluginId: string,
    pages: {
      idPage: number;
      currentTitle: string;
      url: string;
    }[],
  ): Promise<Data> {
    console.log(pages);

    const results = [];
    let consumed_title = 0;

    const customer = await this.customerService.checkPluginId(pluginId);

    if (!customer.data) {
      return {
        status: 'error',
        message: 'Customer_not_found_or_blocked',
      };
    }

    if ((customer.data.isFreemium && customer.data.tokensTitle <= 0)) {
      return {
        status: 'error',
        message: 'Limite_alerte',
      };
    }

    let siteDescription = '';

    if (customer.data.siteDescription) {
      siteDescription = ` ${customer.data.siteDescription}`;
    }

    const testOpenAI = await testOpenAIKey();

    if (!testOpenAI) {
      return {
        status: 'error',
        message: 'Error_with_openai',
      };
    }

    for (const data of pages) {
      console.log(`--- Traitement de ${data.url}`);
      await sleep(300);
      try {
        const pageCustomer = await this.metaTitleRepo.findOne({
          where: { idCustomer: customer.data.id, idPage: data.idPage },
        });

        const summaryText = await getContentByUrl(data.url);

        if (!summaryText) {
          console.warn(`No content found for URL: ${data.url}`);
          continue;
        }

        if (data.currentTitle.length > 40) {
          const prompt = verifyAndGenerateMetaTitlePrompt(
            summaryText.content,
            summaryText.language,
            data.currentTitle,
            summaryText.isHomepage,
            siteDescription,
          );

          const systemPrompt = `Tu es un expert SEO. Tu génères des meta titles efficaces et courts. Ne dépasse jamais 60 caractères (espaces inclus).`;

          if (!customer.data.isFreemium && customer.data.tokens === 0) {
            return {
              status: 'error',
              message: 'Not_enough_tokens',
            };
          }

          const aiResponse = await openAIService(prompt, systemPrompt);

          const decrement = await this.customerService.decrementTokens(pluginId, 'title');
          if (decrement.status === 'success') {
            consumed_title += 1;
          }

          const isTitleValid = aiResponse.toLowerCase().includes('oui');

          console.log({ isTitleValid });

          console.log('response ===> ', aiResponse);
          console.log('response length ===> ', aiResponse.length);

          const newTitle = !isTitleValid ? aiResponse : data.currentTitle;

          console.log('newTitle', newTitle.length);

          if (pageCustomer) {
            await this.metaTitleRepo.save({
              ...pageCustomer,
              oldTitle: data.currentTitle,
              newTitle,
              urlPage: data.url,
            });
          } else {
            await this.metaTitleRepo.save(
              this.metaTitleRepo.create({
                idPage: data.idPage,
                oldTitle: data.currentTitle,
                newTitle,
                urlPage: data.url,
                idCustomer: customer.data.id,
              }),
            );
          }

          results.push({
            idPage: data.idPage,
            title: newTitle,
          });
        } else {
          const prompt = generateMetaTitlePrompt(
            summaryText.content,
            summaryText.language,
            summaryText.isHomepage,
            siteDescription,
          );

          const systemPrompt = `Tu es un expert SEO. Tu génères des meta titles efficaces et courts. Ne dépasse jamais 60 caractères.`;

          if (!customer.data.isFreemium && customer.data.tokens === 0) {
            return {
              status: 'error',
              message: 'Not_enough_tokens',
            };
          }

          const generatedTitle = await openAIService(prompt, systemPrompt);

          const decrement = await this.customerService.decrementTokens(pluginId, 'title');
          if (decrement.status === 'success') {
            consumed_title += 1;
          }

          console.log('response ===> ', generatedTitle);
          console.log('response length ===> ', generatedTitle.length);

          if (pageCustomer) {
            await this.metaTitleRepo.save({
              ...pageCustomer,
              oldTitle: data.currentTitle,
              newTitle: generatedTitle,
              urlPage: data.url,
            });
          } else {
            await this.metaTitleRepo.save(
              this.metaTitleRepo.create({
                idPage: data.idPage,
                oldTitle: data.currentTitle,
                newTitle: generatedTitle,
                idCustomer: customer.data.id,
                urlPage: data.url,
              }),
            );
          }

          results.push({
            idPage: data.idPage,
            title: generatedTitle,
          });
        }
      } catch (error) {
        console.error(error);

        results.push({
          idPage: data.idPage,
          title: undefined,
        });
      }
    }


    console.log('results multiple titles ===>', results);
    
    if (!customer.data.isFreemium && consumed_title > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title,
        consumed_description: 0,
        consumed_keywords: 0,
        consumed_alt: 0,
        consumed_webp: 0,
      });
    }

    return {
      status: 'success',
      message: 'Meta_titles_generated',
      data: results,
    };
  }

  async suggestedMetaTitle(data: {
    pluginId: string;
    idPage: number;
    url: string;
  }): Promise<Data> {
    let consumed_title = 0;
    
    try {
      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      if (customer.data.isFreemium && customer.data.tokensTitle === 0) {
        return {
          status: 'error',
          message: 'Limite_alerte',
        };
      }

      let siteDescription = '';

      const summaryText = await getContentByUrl(data.url);

      if (customer.data.siteDescription && summaryText?.isHomepage) {
        siteDescription = `  ${customer.data.siteDescription}`;
      }

      if (!summaryText) {
        return {
          status: 'error',
          message: 'Content_not_found',
        };
      }

      const testOpenAI = await testOpenAIKey();

      if (!testOpenAI) {
        return {
          status: 'error',
          message: 'Error_with_openai',
        };
      }

      const prompt = suggestedMetaTitlePrompt(
        summaryText.content,
        summaryText.language,
        summaryText.isHomepage,
        siteDescription,
      );

      const systemPrompt = `Tu es un expert SEO. Tu génères des meta titles efficaces et courts. Ne dépasse jamais 60 caractères.`;

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      let generatedTitle = await openAIService(prompt, systemPrompt);

      if (generatedTitle.split('\n- ').length < 3) {
        console.log('length < 3');

        generatedTitle = await openAIService(prompt, systemPrompt);
      }

      if (generatedTitle?.status === 'error') {
        return {
          status: 'error',
          message: 'Error_with_openai',
        };
      }

      const decrement =await this.customerService.decrementTokens(data.pluginId, 'title');
      if (decrement.status === 'success') {
        consumed_title += 1;
      }

      if (consumed_title > 0) {
        await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
          consumed_title,
          consumed_description: 0,
          consumed_keywords: 0,
          consumed_alt: 0,
          consumed_webp: 0,
        });
      }

      return {
        status: 'success',
        message: 'Meta_title_generated',
        data: {
          idPage: data.idPage,
          titles: generatedTitle
            .split('\n- ')
            .filter(Boolean)
            .map((desc: string) => desc.trim()),
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_title_generated_failed',
      };
    }
  }
}
