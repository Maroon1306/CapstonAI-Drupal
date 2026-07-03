import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TokenHistory } from 'src/_typeorm/entities/token.entity';
import { LicenseService } from 'src/license/license.service';
import { Between, Repository } from 'typeorm';

interface TokenHistoryData {
  consumed_title: number;
  consumed_description: number;
  consumed_keywords: number;
  consumed_alt: number;
  consumed_webp: number;
}

@Injectable()
export class TokenHistoryService {
  constructor(
    @InjectRepository(TokenHistory)
    private tokenHistoryRepo: Repository<TokenHistory>,

    private licenseService: LicenseService,
  ) {}

  async getTokenHistoryByLicenseId(licenseId: string) {
    if (!licenseId) {
      return null;
    }

    const license = await this.licenseService.getLicenseById(licenseId);

    if (!license) {
      return null;
    }

    const histories = await this.tokenHistoryRepo.find({
      where: {
        license: {
          id: license.id,
        },
      },
      relations: ['license'],
      order: {
        createdAt: 'DESC',
      },
    });

    const logs = histories.flatMap((h) => {
      const base = {
        timestamp: h.createdAt,
      };

      return [
        h.consumed_title > 0 && {
          ...base,
          action: 'Boost - Meta Title',
          tokens: h.consumed_title,
        },
        h.consumed_description > 0 && {
          ...base,
          action: 'Boost - Meta Description',
          tokens: h.consumed_description,
        },
        h.consumed_keywords > 0 && {
          ...base,
          action: 'Boost - Keywords (SEO)',
          tokens: h.consumed_keywords,
        },
        h.consumed_alt > 0 && {
          ...base,
          action: 'Boost - Image Alt Tag',
          tokens: h.consumed_alt,
        },
        h.consumed_webp > 0 && {
          ...base,
          action: 'Boost - Image Conversion (WebP)',
          tokens: h.consumed_webp,
        },
      ].filter(Boolean);
    });

    return {
      status: 'success',
      message: 'License_token_history_retrieved',
      data: logs,
    };
  }

  async getTokenHistoryByLicenseIdAndDate(licenseId: string, date: Date) {
    if (!licenseId || !date) {
      return null;
    }

    const license = await this.licenseService.getLicenseById(licenseId);
    if (!license) {
      return null;
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await this.tokenHistoryRepo.findOne({
      where: {
        license: {
          id: license.id,
        },
        createdAt: Between(startOfDay, endOfDay),
      },
      order: {
        createdAt: 'DESC',
      },
      relations: ['license'],
    });
  }

  async insertOrUpdateTokenHistory(licenseId: string, data: TokenHistoryData) {
    if (!licenseId) {
      return null;
    }

    const license = await this.licenseService.getLicenseById(licenseId);

    if (!license) {
      return null;
    }

    const tokenHistory = await this.getTokenHistoryByLicenseIdAndDate(license.id, new Date());

    if (tokenHistory) {
      await this.tokenHistoryRepo.update(
        { id: tokenHistory.id },
        {
          consumed_title: data.consumed_title + tokenHistory.consumed_title,
          consumed_description: data.consumed_description + tokenHistory.consumed_description,
          consumed_keywords: data.consumed_keywords + tokenHistory.consumed_keywords,
          consumed_alt: data.consumed_alt + tokenHistory.consumed_alt,
          consumed_webp: data.consumed_webp + tokenHistory.consumed_webp,
        },
      );

      return {
        status: 'success',
        message: 'Token_history_updated',
        data: null,
      }; 
    } else {
      await this.tokenHistoryRepo.save({
        consumed_title: data.consumed_title,
        consumed_description: data.consumed_description,
        consumed_keywords: data.consumed_keywords,
        consumed_alt: data.consumed_alt,
        consumed_webp: data.consumed_webp,
        license: {
          id: license.id,
        },
      });

      return {
        status: 'success',
        message: 'Token_history_created',
        data: null,
      };
    }
  }
}
