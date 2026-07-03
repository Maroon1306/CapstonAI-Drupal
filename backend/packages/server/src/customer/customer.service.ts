import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer, License } from '../_typeorm/entities';
import { Repository } from 'typeorm';
import { CustomerType } from 'src/_typeorm/migrations/1743281079737-customers';
import { Data } from '../interfaces/data';
import { generateSiteDescription } from 'src/prompts/description.prompts';
import { openAIService } from 'src/utils/boost';
import { LicenseService } from 'src/license/license.service';
import { LicenseStatus } from 'src/_typeorm/migrations/1754602272430-licenses';
import { AppType } from 'src/_typeorm/migrations/1770207713222-add-app-type-columns-customers';
import { SlackNotificationService } from 'src/notifications/slack.service';
import { SlackCategory, SlackEvent } from 'src/notifications/slack.types';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private customerRepo: Repository<Customer>,
    private licenseService: LicenseService,
    private readonly slackNotificationService: SlackNotificationService,
  ) {}

  async createCustomer(data: {
    siteUrl: string;
    siteDescription: string;
    isFreemium: boolean;
    appType?: AppType;
  }): Promise<Data> {
    console.log('payload ====> ', data);

    const customerByWebsite = await this.customerRepo.findOne({
      where: [
        {
          website: data.siteUrl,
          isFreemium: !!data.isFreemium,
        },
      ],
    });

    if (customerByWebsite) {
      const pluginId = this.encodeId(customerByWebsite.id);

      return {
        status: 'success',
        message: 'Website_already_exists',
        data: { pluginId },
      };
    }

    const prompt = generateSiteDescription(data.siteUrl, data.siteDescription);

    const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

    const aiResponse = await openAIService(prompt, systemPrompt);

    if (aiResponse?.status === 'error') {
      return {
        status: 'error',
        message: 'Error_with_openai',
      };
    }

    try {
      const savedCustomer = await this.customerRepo.save(
        this.customerRepo.create({
          status: CustomerType.active,
          website: data.siteUrl,
          isFreemium: data.isFreemium,
          siteDescription:
            data.siteDescription?.trim() === '' ? null : aiResponse,
          tokensTitle: data.isFreemium ? 10 : 0,
          tokensDescription: data.isFreemium ? 10 : 0,
          tokensKeyword: data.isFreemium ? 10 : 0,
          appType: data.appType?.trim() === '' ? null : data.appType,
        }),
      );

      console.log({ savedCustomer });

      // Convertir l'ID en base64 URL-safe
      const pluginId = this.encodeId(savedCustomer.id);

      this.slackNotificationService.notify(
        SlackCategory.BUSINESS,
        SlackEvent.PLUGIN_INSTALLED,
        {
          siteUrl: data.siteUrl,
          pluginId,
          appType: data.appType ?? 'unknown',
          isFreemium: data.isFreemium,
        },
      );

      return {
        status: 'success',
        message: 'Customer_created',
        data: { pluginId },
      };
    } catch (error) {
      console.error(error);

      return {
        status: 'error',
        message: 'Customer_created_error',
      };
    }
  }

  async updateStatusCustomer(
    pluginId: string,
    status: CustomerType,
    createCustomer?: {
      siteUrl: string;
      siteDescription: string;
      isFreemium: boolean;
    },
  ): Promise<Data> {
    try {
      const decodedId = this.decodeId(pluginId);

      const customer = await this.customerRepo.findOne({
        where: { id: decodedId },
      });

      if (status === CustomerType.active && !customer) {
        return this.createCustomer(createCustomer);
      }

      if (customer.blockedByAdmin) {
        throw new UnauthorizedException('ID invalide or blocked');
      }

      customer.status = status;
      await this.customerRepo.save(customer);

      if (status === CustomerType.uninstalled) {
        this.slackNotificationService.notify(
          SlackCategory.BUSINESS,
          SlackEvent.PLUGIN_UNINSTALLED,
          {
            siteUrl: customer.website,
            pluginId,
            appType: customer.appType ?? 'unknown',
          },
        );
      }

      return {
        status: 'success',
        message: 'Customer_updated',
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Customer_updated_error',
      };
    }
  }

  async findOne(pluginId: string) {
    if (!pluginId) {
      return null;
    }
    const decodedId = this.decodeId(pluginId);

    return await this.customerRepo.findOne({
      where: { id: decodedId },
    });
  }

  async countsCustomer() {
    const activeCustomers = await this.customerRepo.count({
      where: { status: CustomerType.active },
    });
    const inactiveCustomers = await this.customerRepo.count({
      where: { status: CustomerType.inactive },
    });
    const uninstalledCustomers = await this.customerRepo.count({
      where: { status: CustomerType.uninstalled },
    });

    return {
      activeCustomers,
      inactiveCustomers,
      uninstalledCustomers,
    };
  }

  async activeCustomers() {
    return this.customerRepo.find({
      where: {
        status: CustomerType.active,
      },
    });
  }

  async inactiveCustomers() {
    return this.customerRepo.find({
      where: {
        status: CustomerType.inactive,
      },
    });
  }

  async uninstalledCustomers() {
    return this.customerRepo.find({
      where: {
        status: CustomerType.uninstalled,
      },
    });
  }

  async getAllCustomers() {
    return this.customerRepo.find();
  }

  async checkPluginId(pluginId: string) {
    if (!pluginId) {
      return {
        status: 'error',
        message: 'Plugin_id_required',
      };
    }
    const decodedId = this.decodeId(pluginId);

    try {
      const plugin = await this.customerRepo.findOne({
        where: {
          id: decodedId,
          status: CustomerType.active,
          blockedByAdmin: false,
        },
        relations: ['license'],
      });

      if (!plugin) {
        return {
          status: 'error',
          message: 'Customer_not_found',
        };
      }

      return {
        status: 'success',
        message: 'Customer_found',
        data: {
          ...plugin,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Customer_not_found',
      };
    }
  }

  async checkPlugin(pluginId: string) {
    if (!pluginId) {
      return {
        status: 'error',
        message: 'Plugin_id_required',
      };
    }
    const decodedId = this.decodeId(pluginId);

    try {
      const plugin = await this.customerRepo.findOne({
        where: {
          id: decodedId,
          status: CustomerType.active,
          blockedByAdmin: false,
        },
        relations: ['license', 'license.price'],
      });

      if (!plugin) {
        return {
          status: 'error',
          message: 'Customer_not_found',
        };
      }

      const priceToken = plugin.license?.price?.token ?? null;

      return {
        status: 'success',
        message: 'Customer_found',
        data: {
          status: plugin.status,
          website: plugin.website,
          siteDescription: plugin.siteDescription,
          isFreemium: plugin.isFreemium,
          blockedByAdmin: plugin.blockedByAdmin,
          tokens: plugin.tokens,
          tokensTitle: plugin.tokensTitle,
          tokensDescription: plugin.tokensDescription,
          tokensKeyword: plugin.tokensKeyword,
          priceToken,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Customer_not_found',
      };
    }
  }

  async blockedOrUnblockedPlugin(pluginId: string): Promise<Data> {
    try {
      const decodedId = this.decodeId(pluginId);

      const customer = await this.customerRepo.findOne({
        where: { id: decodedId },
      });

      if (!customer) {
        throw new UnauthorizedException('ID invalide or blocked');
      }

      await this.customerRepo.save({
        ...customer,
        blockedByAdmin: !customer.blockedByAdmin,
      });

      return {
        status: 'success',
        message: `${customer.blockedByAdmin ? 'Customer_unblocked' : 'Customer_blocked'}`,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Customer_updated_error',
      };
    }
  }

  async activateLicense(data: {
    pluginId: string;
    licenseKey: string;
  }): Promise<Data> {
    console.log('activateLicense', data);

    try {
      const customer = await this.findOne(data.pluginId);
      

      if (!customer) {
        throw new UnauthorizedException('ID invalide or blocked');
      }

      const license = await this.licenseService.getLicense(data.licenseKey);

      if (!license) {
        throw new UnauthorizedException('License not found');
      }

      if (license.status !== LicenseStatus.free) {
        throw new UnauthorizedException('License already activated');
      }

      await this.customerRepo.manager.transaction(async (manager) => {
        // Update customer licenseId et tokens
        if (customer.appType === AppType.wordpress) {
          await manager.update(
            Customer, // ou this.customerRepo.metadata.target
            { id: customer.id },
            {
              licenseId: license.id,
              tokens: license.price.token,
            },
          );
        } else if (customer.appType === AppType.shopify) {
          await manager.update(
            Customer, // ou this.customerRepo.metadata.target
            { id: customer.id },
            {
              isFreemium: false,
              licenseId: license.id,
              tokens: license.price.token,
            },
          );
        }

        // Update status de la license
        await manager.update(
          License, // ou this.licenseService.repository.metadata.target
          { id: license.id },
          { status: LicenseStatus.activated, activatedAt: new Date() },
        );
      });

      this.slackNotificationService.notify(
        SlackCategory.BUSINESS,
        SlackEvent.LICENSE_ACTIVATED,
        {
          email: license.email,
          licenseKey: license.key,
          pluginId: data.pluginId,
          siteUrl: customer.website,
        },
      );

      return {
        status: 'success',
        message: 'Customer_activated',
      };
    } catch (error) {
      console.log(error);
      return {
        status: 'error',
        message: 'Customer_activated_error',
      };
    }
  }

  async decrementTokens(pluginId: string, metaType: string): Promise<Data> {
    try {
      const plugin = await this.findOne(pluginId);

      const customer = await this.customerRepo.findOne({
        where: { id: plugin.id },
        relations: ['license'],
      });

      if (!customer) {
        throw new UnauthorizedException('ID invalide or blocked');
      }

      if (!customer.isFreemium && customer.tokens <= 0) {
        throw new UnauthorizedException('Not enough tokens');
      }

      if (
        customer.licenseId &&
        customer.license.status !== LicenseStatus.activated
      ) {
        throw new UnauthorizedException('License expired');
      }

      const updatedCustomer = await this.customerRepo.manager.transaction(async (manager) => {
        const customerToUpdate = await manager.findOne(Customer, {
          where: { id: customer.id },
        });

        if (!customerToUpdate) {
          throw new UnauthorizedException('Client introuvable pendant la transaction');
        }

        if (customerToUpdate.isFreemium === false) {
          customerToUpdate.tokens = Math.max(customerToUpdate.tokens - 1, 0);
        } else {
          if (metaType === 'title') {
            customerToUpdate.tokensTitle = Math.max(customerToUpdate.tokensTitle - 1, 0);
          } else if (metaType === 'description') {
            customerToUpdate.tokensDescription = Math.max(customerToUpdate.tokensDescription - 1, 0);
          } else if (metaType === 'keyword') {
            customerToUpdate.tokensKeyword = Math.max(customerToUpdate.tokensKeyword - 1, 0);
          }
        }

        await manager.save(Customer, customerToUpdate);

        return customerToUpdate;
      });

      return {
        status: 'success',
        message: 'Customer_decremented_tokens',
        data: {
          id: updatedCustomer.id,
          tokens: updatedCustomer.tokens,
          tokensTitle: updatedCustomer.tokensTitle,
          tokensDescription: updatedCustomer.tokensDescription,
          tokensKeyword: updatedCustomer.tokensKeyword,
        },
      };
    } catch (error) {
      console.log(error);
      return {
        status: 'error',
        message: 'Customer_decremented_tokens_error',
      };
    }
  }

  encodeId(id: string) {
    return Buffer.from(id, 'utf-8').toString('base64url');
  }

  decodeId(id: string) {
    return Buffer.from(id, 'base64url').toString('utf-8');
  }
}
