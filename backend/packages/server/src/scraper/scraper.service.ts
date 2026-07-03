import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { CustomerService } from '../customer/customer.service';
import { InjectRepository } from '@nestjs/typeorm';
import { MetaDescription, MetaKeyword, MetaTitle } from '../_typeorm/entities';
import { ILike, Repository } from 'typeorm';
import { Data } from '../interfaces/data';
import { ImageService } from 'src/image/image.service';
import {
  generateLLMPrompt,
  generateMetaDescriptionPrompt,
  generateMetaKeywordPrompt,
  generateMetaTitlePrompt,
  suggestedMetaDescriptionPrompt,
  suggestedMetaKeywordPrompt,
  suggestedMetaTitlePrompt,
  verifyAndGenerateMetaDescriptionPrompt,
  verifyAndGenerateMetaKeywordPrompt,
  verifyAndGenerateMetaTitlePrompt,
} from 'src/prompts/meta-boost.prompts';
import {
  getContentByUrl,
  openAIService,
  sleep,
  testOpenAIKey,
} from 'src/utils/boost';
import { TokenHistoryService } from 'src/token-history/token-history.service';
import { SlackNotificationService } from 'src/notifications/slack.service';
import { SlackCategory, SlackEvent } from 'src/notifications/slack.types';

@Injectable()
export class ScraperService {
  constructor(
    @InjectRepository(MetaTitle)
    private metaTitleRepo: Repository<MetaTitle>,
    @InjectRepository(MetaDescription)
    private metaDescriptionRepo: Repository<MetaDescription>,
    @InjectRepository(MetaKeyword)
    private metaKeywordRepo: Repository<MetaKeyword>,
    @Inject(forwardRef(() => CustomerService))
    private readonly customerService: CustomerService,
    private readonly imageService: ImageService,
    private readonly tokenHistoryService: TokenHistoryService,
    private readonly slackNotificationService: SlackNotificationService,
  ) {}

  async countMetaBoosted(): Promise<Data> {
    const metaTitle = await this.metaTitleRepo.count();
    const metaDescription = await this.metaDescriptionRepo.count();
    const metaKeyword = await this.metaKeywordRepo.count();
    const altImages = await this.imageService.countAltImagesBoosted();

    return {
      status: 'success',
      message: 'Meta_keywords_generated',
      data: {
        metaTitle,
        metaDescription,
        metaKeyword,
        altImages,
      },
    };
  }

  async getAllMetaTitles(search?: string): Promise<Data> {
    const whereCondition = search
      ? { customer: { website: ILike(`%${search}%`) } }
      : {};

    const metaTitles = await this.metaTitleRepo.find({
      where: whereCondition,
      relations: ['customer'],
    });

    return {
      status: 'success',
      message: 'Meta_titles_retrieved',
      data: metaTitles,
    };
  }

  async getAllMetaDescriptions(search?: string): Promise<Data> {
    const whereCondition = search
      ? { customer: { website: ILike(`%${search}%`) } }
      : {};

    const metaDescriptions = await this.metaDescriptionRepo.find({
      where: whereCondition,
      relations: ['customer'],
    });

    return {
      status: 'success',
      message: 'Meta_descriptions_retrieved',
      data: metaDescriptions,
    };
  }

  async getAllMetaKeywords(search?: string): Promise<Data> {
    const whereCondition = search
      ? { customer: { website: ILike(`%${search}%`) } }
      : {};

    const metaKeywords = await this.metaKeywordRepo.find({
      where: whereCondition,
      relations: ['customer'],
    });

    return {
      status: 'success',
      message: 'Meta_keywords_retrieved',
      data: metaKeywords,
    };
  }

  async countMetaTitleBoostedByPluginId(pluginId: string): Promise<number> {
    const metaTitles = await this.metaTitleRepo.count({
      where: {
        idCustomer: pluginId,
      },
    });

    return metaTitles;
  }

  async countMetaDescriptionBoostedByPluginId(
    pluginId: string,
  ): Promise<number> {
    const metaDescriptions = await this.metaDescriptionRepo.count({
      where: {
        idCustomer: pluginId,
      },
    });

    return metaDescriptions;
  }

  async countMetaKeywordBoostedByPluginId(pluginId: string): Promise<number> {
    const metaKeywords = await this.metaKeywordRepo.count({
      where: {
        idCustomer: pluginId,
      },
    });

    return metaKeywords;
  }

  async verifyOrGenerateMetaDescriptionTest(data: {
    pluginId: string;
    idPage: number;
    currentDescription: string;
    // lang: string;
    url: string;
  }): Promise<Data> {
    let consumed_description = 0;

    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      if (customer.data.isFreemium && customer.data.tokensDescription === 0) {
        return {
          status: 'error',
          message: 'Limite_alerte',
        };
      }

      const summaryText = await getContentByUrl(data.url);
      let siteDescription = '';

      if (customer.data.siteDescription && summaryText?.isHomepage) {
        siteDescription = ` ${customer.data.siteDescription}`;
      }

      const pageCustomer = await this.metaDescriptionRepo.findOne({
        where: { idCustomer: customer.data.id, idPage: data.idPage },
      });

      if (!summaryText) {
        return {
          status: 'error',
          message: 'Content_not_found',
        };
      }

      if (data.currentDescription.length > 135) {
        // const prompt = `Voici un extrait du contenu d'une page web :\n\n"${summaryText.content}"\n\nEt voici la meta description actuelle : "${data.currentDescription}".\n\nLa description est-elle pertinente, concise (50-160 caractères), et en lien avec le contenu ${siteDescription} ? Réponds "Oui" ou "Non" et propose une meilleure description si nécessaire. NB: En utilisant la langue "${summaryText.language}".`;

        const prompt = verifyAndGenerateMetaDescriptionPrompt(
          summaryText.content,
          summaryText.language,
          data.currentDescription,
          summaryText.isHomepage,
          siteDescription,
        );

        const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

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

        const decrement = await this.customerService.decrementTokens(
          data.pluginId,
          'description',
        );

        if (decrement.status === 'success') {
          consumed_description += 1;
        }

        const isValid = aiResponse.toLowerCase().includes('oui');

        if (pageCustomer) {
          await this.metaDescriptionRepo.save({
            ...pageCustomer,
            oldDescription: data.currentDescription,
            newDescription: !isValid
              ? aiResponse > 160
                ? aiResponse.slice(0, 157) + '...'
                : aiResponse
              : data.currentDescription,
            urlPage: data.url,
          });
        } else {
          await this.metaDescriptionRepo.save(
            this.metaDescriptionRepo.create({
              idPage: data.idPage,
              oldDescription: data.currentDescription,
              newDescription: !isValid
                ? aiResponse > 160
                  ? aiResponse.slice(0, 157) + '...'
                  : aiResponse
                : data.currentDescription,
              idCustomer: customer.data.id,
              urlPage: data.url,
            }),
          );
        }

        if (consumed_description > 0) {
          await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
            consumed_title: 0,
            consumed_description,
            consumed_keywords: 0,
            consumed_alt: 0,
            consumed_webp: 0,
          });
        }

        return {
          status: 'success',
          message: 'Meta_description_verified',
          data: {
            idPage: data.idPage,
            description: !isValid ? aiResponse : data.currentDescription,
          },
        };
      }

      // Si pas de description du tout
      // const prompt = `Rédige une méta description accrocheuse et optimisée pour le SEO basée sur le contenu suivant ${siteDescription}. Assure-toi qu'elle attire l'attention, résume bien le contenu et ne dépasse pas 160 caractères. NB: En utilisant la langue "${summaryText?.language}" .Et utilise un ton clair, informatif et la langue du texte original.\n\n.${summaryText?.content}`;

      const prompt = generateMetaDescriptionPrompt(
        summaryText.content,
        summaryText.language,
        summaryText.isHomepage,
        siteDescription,
      );

      const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      let suggestedDescription = await openAIService(prompt, systemPrompt);

      const decrement = await this.customerService.decrementTokens(
        data.pluginId,
        'description',
      );

      if (decrement.status === 'success') {
        consumed_description += 1;
      }

      if (
        suggestedDescription.startsWith('"') &&
        suggestedDescription.endsWith('"')
      ) {
        suggestedDescription = suggestedDescription.slice(1, -1);
      }

      if (pageCustomer) {
        await this.metaDescriptionRepo.save({
          ...pageCustomer,
          newDescription:
            suggestedDescription > 160
              ? suggestedDescription.slice(0, 157) + '...'
              : suggestedDescription,
          urlPage: data.url,
        });
      } else {
        await this.metaDescriptionRepo.save(
          this.metaDescriptionRepo.create({
            idPage: data.idPage,
            oldDescription: undefined,
            newDescription:
              suggestedDescription > 160
                ? suggestedDescription.slice(0, 157) + '...'
                : suggestedDescription,
            idCustomer: customer.data.id,
            urlPage: data.url,
          }),
        );
      }

      if (consumed_description > 0) {
        await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
          consumed_title: 0,
          consumed_description,
          consumed_keywords: 0,
          consumed_alt: 0,
          consumed_webp: 0,
        });
      }

      return {
        status: 'success',
        message: 'Meta_description_generated',
        data: {
          idPage: data.idPage,
          description: suggestedDescription,
        },
      };
    } catch (error) {
      console.error(error);

      return {
        status: 'error',
        message: 'Meta_description_generated_failed',
      };
    }
  }

  async verifyOrGenerateMetaDescriptionsTest(
    pluginId: string,
    pages: {
      idPage: number;
      // lang: string;
      currentDescription: string;
      url: string;
    }[],
  ): Promise<Data> {
    console.log(pages);

    this.slackNotificationService.notify(
      SlackCategory.USAGE,
      SlackEvent.BOOST_BATCH_STARTED,
      { pluginId, type: 'description', items: pages.length },
      `${pluginId}:description`,
    );

    const results = [];
    let consumed_description = 0;

    const customer = await this.customerService.checkPluginId(pluginId);
    if (!customer.data) {
      return {
        status: 'error',
        message: 'Customer_not_found_or_blocked',
      };
    }

    if (customer.data.isFreemium && customer.data.tokensDescription === 0) {
      this.slackNotificationService.notify(
        SlackCategory.USAGE,
        SlackEvent.TOKENS_DEPLETED,
        { pluginId, type: 'description' },
        `${pluginId}:description`,
      );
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
        const pageCustomer = await this.metaDescriptionRepo.findOne({
          where: { idCustomer: customer.data.id, idPage: data.idPage },
        });

        const summaryText = await getContentByUrl(data.url);

        if (!summaryText) {
          console.warn(`No content found for URL: ${data.url}`);
          continue;
        }

        console.log('isHomepage', summaryText.isHomepage);

        if (
          data.currentDescription.length > 135 &&
          !data.currentDescription.trim().endsWith('...') &&
          !data.currentDescription.trim().endsWith('…')
        ) {
          // const prompt = `Voici un extrait du contenu d'une page web :\n\n"${summaryText.content}"\n\nEt voici la meta description actuelle : "${data.currentDescription}".\n\nLa description est-elle pertinente, concise (50-160 caractères), et en lien avec le contenu ${summaryText.isHomepage ? siteDescription : ''} ? Réponds "Oui" ou "Non" et propose une meilleure description si nécessaire. NB: En utilisant la langue "${summaryText.language}".`;

          const prompt = verifyAndGenerateMetaDescriptionPrompt(
            summaryText.content,
            summaryText.language,
            data.currentDescription,
            summaryText.isHomepage,
            siteDescription,
          );

          const systemPrompt = `Tu es un expert SEO de 2025. Tu génères des meta description efficaces et descriptif par rapport au contenu. Ne dépasse jamais 160 caractères (espaces inclus).`;

          if (!customer.data.isFreemium && customer.data.tokens === 0) {
            return {
              status: 'error',
              message: 'Not_enough_tokens',
            };
          }

          const aiResponse = await openAIService(prompt, systemPrompt);

          const decrement = await this.customerService.decrementTokens(
            pluginId,
            'description',
          );

          if (decrement.status === 'success') {
            consumed_description += 1;
          }

          const isValid = aiResponse.toLowerCase().includes('oui');

          console.log('isValid', isValid);
          console.log('response', aiResponse);
          console.log('response length', aiResponse.length);

          let formatedDescription = data.currentDescription;
          if (data.currentDescription.length > 160) {
            formatedDescription = data.currentDescription.slice(0, 157) + '...';
          }

          if (pageCustomer) {
            await this.metaDescriptionRepo.save({
              ...pageCustomer,
              oldDescription: formatedDescription,
              newDescription: !isValid
                ? aiResponse > 160
                  ? aiResponse.slice(0, 157) + '...'
                  : aiResponse
                : formatedDescription,
              urlPage: data.url,
            });
          } else {
            await this.metaDescriptionRepo.save(
              this.metaDescriptionRepo.create({
                idPage: data.idPage,
                oldDescription: formatedDescription,
                newDescription: !isValid
                  ? aiResponse > 160
                    ? aiResponse.slice(0, 157) + '...'
                    : aiResponse
                  : formatedDescription,
                idCustomer: customer.data.id,
                urlPage: data.url,
              }),
            );
          }

          results.push({
            idPage: data.idPage,
            description: !isValid ? aiResponse : formatedDescription,
          });
        } else {
          // const prompt = `Rédige une méta description accrocheuse et optimisée pour le SEO basée sur le contenu suivant ${summaryText.isHomepage ? siteDescription : ''}. Assure-toi qu'elle attire l'attention, résume bien le contenu et ne dépasse pas 160 caractères. NB: En utilisant la langue "${summaryText.language}". Et utilise un ton clair, informatif et la langue du texte original.\n\n.${summaryText.content}`;

          const prompt = generateMetaDescriptionPrompt(
            summaryText.content,
            summaryText.language,
            summaryText.isHomepage,
            siteDescription,
          );

          const systemPrompt = `Tu es un expert SEO de 2025. Tu génères des meta description efficaces et descriptif par rapport au contenu. Ne dépasse jamais 160 caractères (espaces inclus).`;

          if (!customer.data.isFreemium && customer.data.tokens === 0) {
            return {
              status: 'error',
              message: 'Not_enough_tokens',
            };
          }

          let suggestedDescription = await openAIService(prompt, systemPrompt);

          const decrement = await this.customerService.decrementTokens(
            pluginId,
            'description',
          );

          if (decrement.status === 'success') {
            consumed_description += 1;
          }

          console.log(
            'currentDescription length',
            data.currentDescription.length,
          );

          console.log('response', suggestedDescription);
          console.log('response length', suggestedDescription.length);

          if (
            suggestedDescription.startsWith('"') &&
            suggestedDescription.endsWith('"')
          ) {
            suggestedDescription = suggestedDescription.slice(1, -1);
          }

          if (suggestedDescription.length > 160) {
            suggestedDescription = suggestedDescription.slice(0, 157) + '...';
          }

          if (pageCustomer) {
            await this.metaDescriptionRepo.save({
              ...pageCustomer,
              newDescription: suggestedDescription,
              urlPage: data.url,
            });
          } else {
            await this.metaDescriptionRepo.save(
              this.metaDescriptionRepo.create({
                idPage: data.idPage,
                oldDescription: undefined,
                newDescription: suggestedDescription,
                idCustomer: customer.data.id,
                urlPage: data.url,
              }),
            );
          }

          results.push({
            idPage: data.idPage,
            description: suggestedDescription,
          });
        }
      } catch (error) {
        console.error(error);

        results.push({
          idPage: data.idPage,
          description: undefined,
        });
      }
    }
    console.log('results multiple descriptions ===>', results);

    if (!customer.data.isFreemium && consumed_description > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description,
        consumed_keywords: 0,
        consumed_alt: 0,
        consumed_webp: 0,
      });
    }

    return {
      status: 'success',
      message: 'Meta_descriptions_generated',
      data: results,
    };
  }

  async verifyOrGenerateMetaKeywordTest(data: {
    pluginId: string;
    idPage: number;
    currentKeyword: string;
    // lang: string;
    url: string;
  }): Promise<Data> {
    let consumed_keywords  = 0;
    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      if (customer.data.isFreemium && customer.data.tokensKeyword === 0) {
        return {
          status: 'error',
          message: 'Limite_alerte',
        };
      }

      const pageCustomer = await this.metaKeywordRepo.findOne({
        where: { idCustomer: customer.data.id, idPage: data.idPage },
      });

      const summaryText = await getContentByUrl(data.url);

      if (!summaryText) {
        return {
          status: 'error',
          message: 'Content_not_found',
        };
      }

      if (data.currentKeyword.length > 0) {
        // const prompt = `Voici un extrait du contenu d'une page web : "${summaryText.content}".
        // Voici les mots-clés actuels (meta keywords) : "${data.currentKeyword}".
        // Si les mots-clés sont pertinents, ne réponds rien.
        // S'ils ne le sont pas, renvoie uniquement une liste de mots-clés optimisés, séparés par des virgules. N'ajoute aucune explication ou phrase. NB: En utilisant la langue "${summaryText.language}"
        //         `;

        const prompt = verifyAndGenerateMetaKeywordPrompt(
          summaryText.content,
          summaryText.language,
          data.currentKeyword,
        );

        const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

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

        const decrement = await this.customerService.decrementTokens(data.pluginId, 'keyword');

        if (decrement.status === 'success') {
          consumed_keywords  += 1;
        }

        const isValid = aiResponse.toLowerCase().includes('oui');
        const match = aiResponse.match(/(?:mots[-\s]clés.*?:)?\s*(.+)/i);
        const suggestedKeywords =
          !isValid && match
            ? match[1].split(',').map((k) => k.trim())
            : data.currentKeyword;

        if (pageCustomer) {
          await this.metaKeywordRepo.save({
            ...pageCustomer,
            oldKeyword: data.currentKeyword,
            newKeyword: suggestedKeywords,
            urlPage: data.url,
          });
        } else {
          await this.metaKeywordRepo.save(
            this.metaKeywordRepo.create({
              idPage: data.idPage,
              oldKeyword: data.currentKeyword,
              newKeyword:
                !isValid && match
                  ? match[1]
                      .split(',')
                      .map((k) => k.trim())
                      .join(', ')
                  : data.currentKeyword,
              urlPage: data.url,
              idCustomer: customer.data.id,
            }),
          );
        }

        if (consumed_keywords  > 0) {
          await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
            consumed_title: 0,
            consumed_description: 0,
            consumed_keywords,
            consumed_alt: 0,
            consumed_webp: 0,
          });
        }

        return {
          status: 'success',
          message: 'Meta_keyword_verified',
          data: {
            idPage: data.idPage,
            keyword:
              !isValid && match
                ? match[1]
                    .split(',')
                    .map((k) => k.trim())
                    .join(', ')
                : data.currentKeyword,
          },
        };
      }

      // Si pas de title du tout
      // const prompt = `Génère une liste de mots-clés pertinents et optimisés pour le SEO basée sur le contenu suivant. Les mots-clés doivent être liés au sujet, variés, et refléter les termes que les utilisateurs recherchent souvent. Limite la réponse à environ 10-15 mots-clés et séparer par des virgules. NB: En utilisant la langue "${summaryText.language}". Utilise la langue du texte original\n\n.${summaryText.content}`;

      const prompt = generateMetaKeywordPrompt(
        summaryText.content,
        summaryText.language,
      );

      const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      const completion = await openAIService(prompt, systemPrompt);

      if (completion?.status === 'error') {
        return {
          status: 'error',
          message: 'Error_with_openai',
        };
      }

      const decrement = await this.customerService.decrementTokens(data.pluginId, 'keyword');

      if (decrement.status === 'success') {
        consumed_keywords  += 1;
      }

      const suggestedKeywords = completion.split(',').map((k) => k.trim());

      if (pageCustomer) {
        await this.metaKeywordRepo.save({
          ...pageCustomer,
          newKeyword: suggestedKeywords.join(', '),
          urlPage: data.url,
        });
      } else {
        await this.metaKeywordRepo.save(
          this.metaKeywordRepo.create({
            idPage: data.idPage,
            oldKeyword: undefined,
            newKeyword: suggestedKeywords.join(', '),
            idCustomer: customer.data.id,
            urlPage: data.url,
          }),
        );
      }

      if (consumed_keywords  > 0) {
        await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
          consumed_title: 0,
          consumed_description: 0,
          consumed_keywords,
          consumed_alt: 0,
          consumed_webp: 0,
        });
      }

      return {
        status: 'success',
        message: 'Meta_keyword_generated',
        data: {
          idPage: data.idPage,
          keyword: suggestedKeywords.join(', '),
        },
      };
    } catch (error) {
      console.error(error);

      return {
        status: 'error',
        message: 'Meta_keyword_generated_failed',
      };
    }
  }

  async verifyOrGenerateMetaKeywordsTest(
    pluginId: string,
    pages: {
      idPage: number;
      // lang: string;
      currentKeyword: string;
      url: string;
    }[],
  ): Promise<Data> {
    console.log(pages);

    this.slackNotificationService.notify(
      SlackCategory.USAGE,
      SlackEvent.BOOST_BATCH_STARTED,
      { pluginId, type: 'keyword', items: pages.length },
      `${pluginId}:keyword`,
    );

    const results = [];
    let consumed_keywords  = 0;

    const customer = await this.customerService.checkPluginId(pluginId);
    if (!customer.data) {
      return {
        status: 'error',
        message: 'Customer_not_found_or_blocked',
      };
    }

    if (customer.data.isFreemium && customer.data.tokensKeyword === 0) {
      this.slackNotificationService.notify(
        SlackCategory.USAGE,
        SlackEvent.TOKENS_DEPLETED,
        { pluginId, type: 'keyword' },
        `${pluginId}:keyword`,
      );
      return {
        status: 'error',
        message: 'Limite_alerte',
      };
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
        const pageCustomer = await this.metaKeywordRepo.findOne({
          where: { idCustomer: customer.data.id, idPage: data.idPage },
        });

        const summaryText = await getContentByUrl(data.url);
        if (!summaryText) {
          console.warn(`No content found for URL: ${data.url}`);
          continue;
        }

        if (data.currentKeyword.length > 0) {
          // const prompt = `Voici un extrait du contenu d'une page web : "${summaryText.content}".
          //  Voici les mots-clés actuels (meta keywords) : "${data.currentKeyword}".
          //  Si les mots-clés sont pertinents, ne réponds rien.
          //  S'ils ne le sont pas, renvoie uniquement une liste de mots-clés optimisés, séparés par des virgules. N'ajoute aucune explication ou phrase. NB: En utilisant la langue "${summaryText.language}"
          // `;

          const prompt = verifyAndGenerateMetaKeywordPrompt(
            summaryText.content,
            summaryText.language,
            data.currentKeyword,
          );

          const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

          if (!customer.data.isFreemium && customer.data.tokens === 0) {
            return {
              status: 'error',
              message: 'Not_enough_tokens',
            };
          }

          const aiResponse = await openAIService(prompt, systemPrompt);

          const decrement = await this.customerService.decrementTokens(
            pluginId,
            'keyword',
          );

          if (decrement.status === 'success') {
            consumed_keywords  += 1;
          }

          const isValid = aiResponse.toLowerCase().includes('oui');
          const match = aiResponse.match(/(?:mots[-\s]clés.*?:)?\s*(.+)/i);
          const suggestedKeywords =
            !isValid && match
              ? match[1]
                  .split(',')
                  .map((k) => k.trim())
                  .join(', ')
              : data.currentKeyword;

          if (pageCustomer) {
            await this.metaKeywordRepo.save({
              ...pageCustomer,
              oldKeyword: data.currentKeyword,
              newKeyword: suggestedKeywords,
              urlPage: data.url,
            });
          } else {
            await this.metaKeywordRepo.save(
              this.metaKeywordRepo.create({
                idPage: data.idPage,
                oldKeyword: data.currentKeyword,
                newKeyword: suggestedKeywords,
                idCustomer: customer.data.id,
                urlPage: data.url,
              }),
            );
          }

          results.push({
            idPage: data.idPage,
            keyword: suggestedKeywords,
          });
        } else {
          // const prompt = `Génère une liste de mots-clés pertinents et optimisés pour le SEO basée sur le contenu suivant. Les mots-clés doivent être liés au sujet, variés, et refléter les termes que les utilisateurs recherchent souvent. Limite la réponse à environ 10-15 mots-clés et séparer par des virgules. NB: En utilisant la langue "${summaryText.language}". Utilise la langue du texte original\n\n.${summaryText.content}`;

          const prompt = generateMetaKeywordPrompt(
            summaryText.content,
            summaryText.language,
          );

          const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

          if (!customer.data.isFreemium && customer.data.tokens === 0) {
            return {
              status: 'error',
              message: 'Not_enough_tokens',
            };
          }

          const aiResponse = await openAIService(prompt, systemPrompt);

          const decrement = await this.customerService.decrementTokens(
            pluginId,
            'keyword',
          );

          if (decrement.status === 'success') {
            consumed_keywords  += 1;
          }

          const suggestedKeywords = aiResponse.split(',').map((k) => k.trim());

          if (pageCustomer) {
            await this.metaKeywordRepo.save({
              ...pageCustomer,
              newKeyword: suggestedKeywords.join(', '),
              urlPage: data.url,
            });
          } else {
            await this.metaKeywordRepo.save(
              this.metaKeywordRepo.create({
                idPage: data.idPage,
                oldKeyword: undefined,
                newKeyword: suggestedKeywords.join(', '),
                idCustomer: customer.data.id,
                urlPage: data.url,
              }),
            );
          }

          results.push({
            idPage: data.idPage,
            keyword: suggestedKeywords.join(', '),
          });
        }
      } catch (error) {
        console.error(error);

        results.push({
          idPage: data.idPage,
          keyword: undefined,
        });
      }
    }
    console.log('results multiple keywords ===>', results);

    if (!customer.data.isFreemium && consumed_keywords  > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description: 0,
        consumed_keywords,
        consumed_alt: 0,
        consumed_webp: 0,
      });
    }

    return {
      status: 'success',
      message: 'Meta_keywords_generated',
      data: results,
    };
  }

  async suggestedMetaDescription(data: {
    pluginId: string;
    idPage: number;
    url: string;
  }): Promise<Data> {
    let consumed_description = 0;

    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      if (customer.data.isFreemium && customer.data.tokensDescription === 0) {
        return {
          status: 'error',
          message: 'Limite_alerte',
        };
      }

      let siteDescription = '';

      const summaryText = await getContentByUrl(data.url);

      console.log('ishomepage ===> ', summaryText?.isHomepage);
      console.log('description ===> ', customer.data.siteDescription);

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

      const prompt = suggestedMetaDescriptionPrompt(
        summaryText.content,
        summaryText.language,
        summaryText.isHomepage,
        siteDescription,
      );

      const systemPrompt = `Tu es un expert SEO. Tu génères des meta descriptions efficaces, descriptives et courtes. Ne dépasse jamais 160 caractères (espaces inclus).`;

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      let generatedDescription = await openAIService(prompt, systemPrompt);

      const decrement = await this.customerService.decrementTokens(
        data.pluginId,
        'description',
      );

      if (decrement.status === 'success') {
        consumed_description += 1;
      }

      if (generatedDescription.split('\n- ').length < 3) {
        console.log('length < 3');

        if (!customer.data.isFreemium && customer.data.tokens === 0) {
          return {
            status: 'error',
            message: 'Not_enough_tokens',
          };
        }

        generatedDescription = await openAIService(prompt, systemPrompt);

        const decrement = await this.customerService.decrementTokens(
          data.pluginId,
          'description',
        );

        if (decrement.status === 'success') {
          consumed_description += 1;
        }
      }

      if (generatedDescription?.status === 'error') {
        return {
          status: 'error',
          message: 'Error_with_openai',
        };
      }

      if (consumed_description > 0) {
        await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
          consumed_title: 0,
          consumed_description,
          consumed_keywords: 0,
          consumed_alt: 0,
          consumed_webp: 0,
        });
      }

      return {
        status: 'success',
        message: 'Meta_description_generated',
        data: {
          idPage: data.idPage,
          descriptions: generatedDescription
            .split('\n- ')
            .filter(Boolean)
            .map((desc: string) => desc.trim()),
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_description_generated_failed',
      };
    }
  }

  async suggestedMetaKeywordTest(data: {
    pluginId: string;
    idPage: number;
    url: string;
  }): Promise<Data> {
    let consumed_keywords  = 0;
    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      if (customer.data.isFreemium && customer.data.tokensKeyword === 0) {
        return {
          status: 'error',
          message: 'Limite_alerte',
        };
      }

      const summaryText = await getContentByUrl(data.url);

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

      const prompt = suggestedMetaKeywordPrompt(
        summaryText.content,
        summaryText.language,
      );

      const systemPrompt = `Tu es un expert SEO. Tu génères des meta keywords efficaces. Ne dépasse jamais de 10 mots clés.`;

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      let generatedKeyword = await openAIService(prompt, systemPrompt);

      const decrement = await this.customerService.decrementTokens(data.pluginId, 'keyword');

      if (decrement.status === 'success') {
        consumed_keywords  += 1;
      }

      if (generatedKeyword.split('\n').length < 3) {
        console.log('length < 3');

        if (!customer.data.isFreemium && customer.data.tokens === 0) {
          return {
            status: 'error',
            message: 'Not_enough_tokens',
          };
        }

        generatedKeyword = await openAIService(prompt, systemPrompt);

        const decrement = await this.customerService.decrementTokens(data.pluginId, 'keyword');

        if (decrement.status === 'success') {
          consumed_keywords  += 1;
        }
      }

      if (generatedKeyword?.status === 'error') {
        return {
          status: 'error',
          message: 'Error_with_openai',
        };
      }

      if (consumed_keywords  > 0) {
        await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
          consumed_title: 0,
          consumed_description: 0,
          consumed_keywords,
          consumed_alt: 0,
          consumed_webp: 0,
        });
      }

      return {
        status: 'success',
        message: 'Meta_keyword_generated',
        data: {
          idPage: data.idPage,
          keywords: generatedKeyword
            .split('\n')
            .filter(Boolean)
            .map((desc: string) => desc.trim()),
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_keyword_generated_failed',
      };
    }
  }

  async updateMetaTitle(data: {
    pluginId: string;
    idPage: number;
    url: string;
    title: string;
  }): Promise<Data> {
    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      const pageCustomer = await this.metaTitleRepo.findOne({
        where: { idCustomer: customer.data.id, idPage: data.idPage },
      });
      
      if (customer.data.isFreemium && customer.data.tokensTitle === 0 && !pageCustomer) {
        return {
          status: 'error',
          message: 'TITLE_LIMITE_ALERTE',
        };
      }

      if (!pageCustomer) {
        await this.metaTitleRepo.save(
          this.metaTitleRepo.create({
            idPage: data.idPage,
            oldTitle: undefined,
            newTitle: data.title,
            idCustomer: customer.data.id,
            urlPage: data.url,
          }),
        );
        return {
          status: 'success',
          message: 'Meta_title_updated',
          data: {
            idPage: data.idPage,
            title: data.title,
          },
        };
      }

      await this.metaTitleRepo.save({
        ...pageCustomer,
        newTitle: data.title,
      });

      return {
        status: 'success',
        message: 'Meta_title_updated',
        data: {
          idPage: data.idPage,
          title: data.title,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_title_update_failed',
      };
    }
  }

  async updateMetaDescription(data: {
    pluginId: string;
    idPage: number;
    url: string;
    description: string;
  }): Promise<Data> {
    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      const pageCustomer = await this.metaDescriptionRepo.findOne({
        where: { idCustomer: customer.data.id, idPage: data.idPage },
      });

      if (customer.data.isFreemium && customer.data.tokensDescription === 0 && !pageCustomer) {
        return {
          status: 'error',
          message: 'DESCRIPTION_LIMITE_ALERTE',
        };
      }

      if (!pageCustomer) {
        await this.metaDescriptionRepo.save(
          this.metaDescriptionRepo.create({
            idPage: data.idPage,
            oldDescription: undefined,
            newDescription: data.description,
            idCustomer: customer.data.id,
            urlPage: data.url,
          }),
        );
        return {
          status: 'success',
          message: 'Meta_description_updated',
          data: {
            idPage: data.idPage,
            description: data.description,
          },
        };
      }

      await this.metaDescriptionRepo.save({
        ...pageCustomer,
        newDescription: data.description,
      });

      return {
        status: 'success',
        message: 'Meta_description_updated',
        data: {
          idPage: data.idPage,
          description: data.description,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_description_update_failed',
      };
    }
  }

  async updateMetaKeyword(data: {
    pluginId: string;
    idPage: number;
    url: string;
    keyword: string;
  }): Promise<Data> {
    try {
      console.log(data);

      const customer = await this.customerService.checkPluginId(data.pluginId);
      if (!customer.data) {
        return {
          status: 'error',
          message: 'Customer_not_found_or_blocked',
        };
      }

      const pageCustomer = await this.metaKeywordRepo.findOne({
        where: { idCustomer: customer.data.id, idPage: data.idPage },
      });

      if (customer.data.isFreemium && customer.data.tokensKeyword === 0 && !pageCustomer) {
        return {
          status: 'error',
          message: 'KEYWORD_LIMITE_ALERTE',
        };
      }

      if (!pageCustomer) {
        await this.metaKeywordRepo.save(
          this.metaKeywordRepo.create({
            idPage: data.idPage,
            oldKeyword: undefined,
            newKeyword: data.keyword,
            idCustomer: customer.data.id,
            urlPage: data.url,
          }),
        );
        return {
          status: 'success',
          message: 'Meta_keyword_updated',
          data: {
            idPage: data.idPage,
            keyword: data.keyword,
          },
        };
      }

      await this.metaKeywordRepo.save({
        ...pageCustomer,
        newKeyword: data.keyword,
      });

      return {
        status: 'success',
        message: 'Meta_keyword_updated',
        data: {
          idPage: data.idPage,
          keyword: data.keyword,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Meta_keyword_update_failed',
      };
    }
  }

  async findMetaTitleByUrl(urlPage: string) {
    return this.metaTitleRepo.findOne({
      where: [
        { urlPage },
        {
          urlPage: urlPage.endsWith('/') ? urlPage.slice(0, -1) : urlPage + '/',
        },
      ],
    });
  }

  async getSiteData(pluginId: string) {
    const customer = await this.customerService.checkPluginId(pluginId);
    if (!customer.data) {
      return {
        status: 'error',
        message: 'Customer_not_found_or_blocked',
      };
    }

    // 1. Récupération des données avec un tri pour avoir les plus récents
    const title_data = await this.metaTitleRepo.find({
      where: { idCustomer: customer.data.id },
      order: { id: 'DESC' }, 
      take: 20,
    });

    const description_data = await this.metaDescriptionRepo.find({
      where: { idCustomer: customer.data.id },
      order: { id: 'DESC' },
      take: 20,
    });

    // 2. Fusion et formatage des données pour le Prompt IA
    const pagesMap = new Map<string, { title: string; description: string }>();

    // On peuple la Map avec les titres
    title_data.forEach(item => {
      const pageUrl = item.urlPage;
      pagesMap.set(pageUrl, {
        title: item.newTitle || '',
        description: ''
      });
    });

    // On complète la Map avec les descriptions
    description_data.forEach(item => {
      const pageUrl = item.urlPage;
      if (pagesMap.has(pageUrl)) {
        // La page existe déjà, on ajoute la description
        pagesMap.get(pageUrl)!.description = item.newDescription || '';
      } else {
        // La page n'avait pas de titre généré, on l'ajoute quand même avec juste la description
        pagesMap.set(pageUrl, {
          title: '',
          description: item.newDescription || ''
        });
      }
    });

    // 3. Création de la chaîne de caractères finale
    let listeDesPagesFormatee = '';
    pagesMap.forEach((data, url) => {
      // Format attendu : - URL: [url] | Titre: [title] | Desc: [description]
      listeDesPagesFormatee += `- URL: ${url} | Titre: ${data.title} | Desc: ${data.description}\n`;
    });

    // 4. On renvoie le tout
    return {
      status: 'success',
      message: 'Site_data_retrieved',
      data: {
        formattedPagesList: listeDesPagesFormatee, // Ta variable prête à être injectée dans OpenAI !
      },
    };
  }

  async generateLLMS(data: {pluginId: string, nbPages: number}) {
    const customer = await this.customerService.checkPluginId(data.pluginId);
    if (!customer.data) {
      return {
        status: 'error',
        message: 'Customer_not_found_or_blocked',
      };
    }

    if (customer.data.isFreemium && customer.data.tokens === 0) {
      return {
        status: 'error',
        message: 'Not_enough_tokens',
      };
    }

    const testOpenAI = await testOpenAIKey();

    const siteData = await this.getSiteData(data.pluginId);

    if (!testOpenAI) {
      return {
        status: 'error',
        message: 'Error_with_openai',
      };
    }

    if (!siteData.data) {
      return {
        status: 'error',
        message: 'Site_data_not_found',
      };
    }

    const prompt = generateLLMPrompt(siteData.data.formattedPagesList, customer.data);

    const systemPrompt = `
    Tu es un expert en GEO (Generative Engine Optimization) et en structuration de données Markdown. 
    Ta mission est de rédiger un fichier llms.txt parfait. Ce fichier servira de manifeste pour les Large Language Models (ChatGPT, Claude, Perplexity) afin qu'ils comprennent, ingèrent et citent parfaitement le site web cible.

    RÈGLES DE FORMATAGE STRICTES :
    1. Markdown pur : Utilise uniquement la structure Markdown avec des titres (#, ##).
    2. Concision absolue : Ne garde que l'essentiel pour économiser les tokens des IA qui liront ce fichier. Fais des phrases courtes et impactantes.
    3. Aucune introduction ni conclusion conversationnelle : Ne dis pas "Voici le fichier" ou "J'ai terminé". Renvoie UNIQUEMENT le contenu du fichier Markdown.

    STRUCTURE OBLIGATOIRE DU FICHIER :
    # [Nom du Site]
    ## Overview
    (Un résumé de 2-3 phrases sur l'utilité du site et sa proposition de valeur unique, déduit de l'expertise globale et des pages).

    ## Core Content & Services
    (Une liste à puces structurée des pages les plus importantes déduites de la liste fournie. Pour chaque point utilise le format : - [Titre Optimisé](URL) : Description optimisée reformulée de manière très concise).

    ## Target Audience
    (Un court paragraphe définissant à qui s'adresse ce contenu, déduit des descriptions fournies).

    ## Key Metadata
    - Content updated via [CMS]
    - Managed by [Nom du Site]`;

    if (customer.data.isFreemium || (customer.data.tokens === 0)) {
      return {
        status: 'error',
        message: 'Permission_not_granted_or_Not_enough_tokens',
      };
    }

    let generated_llms = await openAIService(prompt, systemPrompt);

    const decrement = await this.customerService.decrementTokens(
      data.pluginId,
      'description',
    );

    if (decrement.status === 'success') {
      generated_llms += 1;
    }

    if (generated_llms.split('\n- ').length < 3) {
      console.log('length < 3');

      if (!customer.data.isFreemium && customer.data.tokens === 0) {
        return {
          status: 'error',
          message: 'Not_enough_tokens',
        };
      }

      generated_llms = await openAIService(prompt, systemPrompt);

      const decrement = await this.customerService.decrementTokens(
        data.pluginId,
        'description',
      );

      if (decrement.status === 'success') {
        generated_llms += 1;
      }
    }

    return {
      status: 'success',
      message: 'LLM_generated',
      data: {
        generated_llms: generated_llms
          .split('\n- ')
          .filter(Boolean)
          .map((desc: string) => desc.trim()),
      },
    };
  }
}
