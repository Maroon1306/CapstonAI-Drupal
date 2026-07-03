import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { Customer, License } from 'src/_typeorm/entities';
import { LicenseStatus } from 'src/_typeorm/migrations/1754602272430-licenses';
import { PaymentIntentService } from 'src/payment-intent/payment-intent.service';
import { SubscriptionService } from 'src/subscription/subscription.service';
import { Repository } from 'typeorm';

@Injectable()
export class LicenseService {
  constructor(
    @InjectRepository(License)
    private licenseRepo: Repository<License>,
    @InjectRepository(Customer)
    private customerRepo: Repository<Customer>,
    private subscriptionService: SubscriptionService,
    private paymentIntentService: PaymentIntentService,
  ) {}

  private generateLicenseKey() {
    return Array.from({ length: 4 }, () =>
      randomBytes(3).toString('hex').toUpperCase(),
    ).join('-');
  }

  async generateLicense(data: {
    priceId: string;
    email: string;
    stripeSubscriptionId?: string;
    stripePaymentIntentId?: string;
  }) {
    let key: string;
    let exists = true;
    let subscriptionId = null;
    let paymentIntentId = null;

    while (exists) {
      key = this.generateLicenseKey();
      exists = await this.licenseRepo.exists({ where: { key } });
    }

    if (data.stripeSubscriptionId) {
      const subscription = await this.subscriptionService.findOneByStripeId(
        data.stripeSubscriptionId,
      );

      subscriptionId = subscription?.id;
    }

    if (data.stripePaymentIntentId) {
      const paymentIntent = await this.paymentIntentService.findOneByStripeId(
        data.stripePaymentIntentId,
      );

      paymentIntentId = paymentIntent?.id;
    }

    console.log()

    await this.licenseRepo.save({
      key,
      email: data.email,
      status: LicenseStatus.free,
      priceId: data.priceId,
      subscriptionId,
      paymentIntentId,
    });
    return key;
  }

  async getLicense(key: string) {
    if (!key) {
      return null;
    }
    return await this.licenseRepo.findOne({
      where: { key },
      relations: ['price'],
    });
  }

  async updateStatusLicense(licenseId: string, status: LicenseStatus) {
    await this.licenseRepo.update(
      { id: licenseId },
      {
        status,
      },
    );
  }

  async getAllLicenses(search?: string, status?: string) {
    const query = this.licenseRepo
      .createQueryBuilder('license')
      .leftJoinAndSelect('license.customer', 'customer')
      .leftJoinAndSelect('license.price', 'price');

    if (status && status !== 'all') {
      query.where('license.status = :status', { status });
    }

    if (search) {
      query.andWhere('customer.website ILIKE :search OR license.key ILIKE :search OR license.email ILIKE :search', {
        search: `%${search}%`,
      });
    }

    query.select([
      'license.id',
      'license.key',
      'license.status',
      'license.email',
      'customer.website',
      'customer.tokens',
      'price.token',
    ]);

    const licenses = await query.getMany();

    return {
      status: 'success',
      message: 'Licenses_retrieved',
      data: licenses,
    };
  }

  async resetLicense(licenseId: string) {
    const license = await this.licenseRepo.findOne({
      where: { id: licenseId },
      relations: ['price', 'customer'],
    });

    if (!license) {
      return {
        status: 'error',
        message: 'License_not_found',
        data: null,
      };
    }

    if (license.status !== LicenseStatus.activated) {
      return {
        status: 'error',
        message: 'License_not_active',
        data: null,
      };
    }

    const token = license.price.token;

    await this.customerRepo.update(
      { id: license.customer.id },
      {
        tokens: token,
      },
    );

    return {
      status: 'success',
      message: 'License_reset',
      data: null,
    };
  }

  async toggleStatusLicense(licenseId: string) {
    const license = await this.licenseRepo.findOne({
      where: { id: licenseId },
      relations: ['price', 'customer'],
    });

    if (!license) {
      return {
        status: 'error',
        message: 'License_not_found',
        data: null,
      };
    }

    await this.licenseRepo.update(
      { id: licenseId },
      {
        status: license.status === LicenseStatus.free ? LicenseStatus.activated : LicenseStatus.free,
      },
    );

    return {
      status: 'success',
      message: 'License_activated',
      data: null,
    };
  }

  async addTokens(licenseId: string, tokens: number) {
    const license = await this.licenseRepo.findOne({
      where: { id: licenseId },
      relations: ['price', 'customer'],
    });

    if (!license || !license.customer) {
      return {
        status: 'error',
        message: 'License_or_customer_not_found',
        data: null,
      };
    }

    await this.customerRepo.update(
      { id: license.customer.id },
      {
        tokens: license.customer.tokens + tokens,
      },
    );

    return {
      status: 'success',
      message: 'License_added',
      data: null,
    };
  }

  async getLicenseById(licenseId: string) {
    return await this.licenseRepo.findOne({
      where: { id: licenseId },
      relations: ['price', 'customer'],
    });
  }

  async getLicensesByCustomerId(customerId: string) {
    return await this.licenseRepo.find({
      where: { customer: { id: customerId } },
      relations: ['price', 'customer'],
    });
  }
}
