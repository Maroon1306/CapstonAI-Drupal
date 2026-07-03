import { forwardRef, Inject, Injectable } from '@nestjs/common';
import axios from 'axios';
import { CustomerService } from '../customer/customer.service';
import { Data } from '../interfaces/data';
import { InjectRepository } from '@nestjs/typeorm';
import { AltImage, ConversionImage, Customer } from '../_typeorm/entities';
import { ILike, Repository } from 'typeorm';
import sharp from 'sharp';
import * as path from 'path';
import fs from 'fs/promises';
import { sleep, testOpenAIKey } from 'src/utils/boost';
import { TokenHistoryService } from 'src/token-history/token-history.service';

@Injectable()
export class ImageService {
  constructor(
    @InjectRepository(AltImage)
    private altImageRepo: Repository<AltImage>,
    @InjectRepository(ConversionImage)
    private conversionImageRepo: Repository<ConversionImage>,
    @Inject(forwardRef(() => CustomerService))
    private readonly customerService: CustomerService,
    private readonly tokenHistoryService: TokenHistoryService,
  ) {}

  private async getCustomer(pluginId: string) {
    return this.customerService.checkPluginId(pluginId);
  }

  private async findImage(customerId: string, idImage: number) {
    return this.altImageRepo.findOne({
      where: {
        idCustomer: customerId,
        idImage,
      },
    });
  }

  async countAltImagesBoosted(): Promise<number> {
    const altImages = await this.altImageRepo.count();

    return altImages;
  }

  private async processImageAlt(
    customer: Customer,
    image: {
      idPage: number;
      idImage: number;
      currentAlt: string;
      imageUrl: string;
      pageUrl: string;
    },
  ): Promise<any> {
    const { idPage, idImage, currentAlt, imageUrl, pageUrl } = image;
    const truncatedAlt =
      currentAlt.length > 125 ? currentAlt.slice(0, 122) + '...' : currentAlt;

    if (!imageUrl) {
      return {
        status: 'ignored',
        message: 'Image inline ou sans src',
        src: imageUrl,
        alt: currentAlt,
      };
    }

    const isSvg =
      imageUrl.endsWith('.svg') || imageUrl.startsWith('data:image/svg+xml');
    const isDataUri = imageUrl.startsWith('data:');

    try {
      const pageImage = await this.findImage(customer.id, idImage);

      // if (pageImage) {
      //   return {
      //     status: 'ignored',
      //     message: 'Image_already_boosted',
      //     src: imageUrl,
      //     alt: currentAlt,
      //   };
      // }

      let suggestion: string | undefined;

      if (isSvg) {
        suggestion = await this.analyzeSvgAndSuggestAlt(imageUrl);
      } else if (isDataUri) {
        suggestion = await this.analyzeImageAndSuggestAlt(imageUrl, currentAlt);
      } else {
        const base64Image = await this.downloadAndConvertToBase64(imageUrl);
        suggestion = await this.analyzeImageAndSuggestAlt(
          base64Image,
          currentAlt,
        );
      }

      if (!suggestion && !isSvg && !isDataUri) {
        return {
          status: 'error',
          src: imageUrl,
          message: 'Analyse_image_failed',
        };
      }

      const newAlt =
        suggestion ?? (isDataUri && !currentAlt ? suggestion : truncatedAlt);

      if (!pageImage) {

        await this.altImageRepo.save(
          this.altImageRepo.create({
            idPage,
            idImage,
            oldAltImage: currentAlt,
            newAltImage: newAlt,
            idCustomer: customer.id,
            urlPage: pageUrl,
            imageUrl,
          }),
        );
      } else {
        await this.altImageRepo.save({
          ...pageImage,
          newAltImage: newAlt,
        });
      }

      return {
        status: 'success',
        message: 'Alternatives_images_generated',
        data: {
          idPage,
          idImage,
          src: imageUrl,
          alt: currentAlt,
          altSuggested: suggestion ?? truncatedAlt,
        },
      };
    } catch (error) {
      console.error(`Erreur pour l’image ${imageUrl}`, error.message);
      return {
        status: 'error',
        src: imageUrl,
        message: error.message,
      };
    }
  }

  async convertSingleImage(
    pluginId: string,
    img: {
      idPage: number;
      idImage: number;
      imageUrl: string;
      pageUrl: string;
    },
  ) {
    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return {
        status: 'error',
        message: 'Customer_not_found',
      };
    }

    const countConversionImagesBoosted =
      await this.countConversionImageBoostedByPluginId(customer.data.id);

    if (customer.data.isFreemium && countConversionImagesBoosted >= 10) {
      return {
        status: 'error',
        message: 'Limite_alerte',
      };
    }

    const tmpDir = path.join(__dirname, '..', '..', 'public', 'uploads', 'tmp');
    const webpDir = path.join(
      __dirname,
      '..',
      '..',
      'public',
      'uploads',
      'webp',
    );

    await fs.mkdir(tmpDir, { recursive: true });
    await fs.mkdir(webpDir, { recursive: true });

    const fileName = `${pluginId}-${img.idPage}-${img.idImage}`;

    const jpgPath = path.join(tmpDir, `${fileName}.jpg`);
    const webpPath = path.join(webpDir, `${fileName}-CAI.webp`);

    try {
      const converterdImage = await this.conversionImageRepo.findOne({
        where: {
          idCustomer: customer.data.id,
          idPage: img.idPage,
          idImage: img.idImage,
          oldPath: img.imageUrl,
        },
      });

      const checkUrl = await this.conversionImageRepo.findOne({
        where: {
          oldPath: img.imageUrl,
        },
      });

      if (converterdImage) {
        return {
          status: 'ignored',
          message: 'Image_already_boosted',
          src: img.imageUrl,
        };
      } else if (
        checkUrl &&
        (checkUrl.idPage !== img.idPage || checkUrl.idImage !== img.idImage)
      ) {
        const saved = await this.conversionImageRepo.save(
          this.conversionImageRepo.create({
            idPage: img.idPage,
            idImage: img.idImage,
            oldPath: img.imageUrl,
            newPath: checkUrl.newPath,
            idCustomer: customer.data.id,
            urlPage: img.pageUrl,
            originalSize: checkUrl.originalSize,
            compressedSize: checkUrl.compressedSize,
          }),
        );

        return {
          status: 'success',
          message: 'Image_downloaded_converted',
          data: {
            idPage: img.idPage,
            idImage: img.idImage,
            imageUrlWebp: `${process.env.SERVER_URL}${saved.newPath}`,
            oldImageUrl: img.imageUrl,
          },
        };
      } else {
        const response = await axios.get(img.imageUrl, {
          responseType: 'arraybuffer',
        });

        const buffer = Buffer.from(response.data, 'binary');

        await fs.writeFile(jpgPath, buffer);

        const statsOriginal = await fs.stat(jpgPath);

        console.log('stats original', statsOriginal);
        await sharp(jpgPath).webp({ quality: 80 }).toFile(webpPath);

        const statsCompressed = await fs.stat(webpPath);
        console.log('stats compressed', statsCompressed);

        const relativeWebpPath = `/uploads/webp/${fileName}-CAI.webp`;

        const saved = await this.conversionImageRepo.save(
          this.conversionImageRepo.create({
            idPage: img.idPage,
            idImage: img.idImage,
            oldPath: img.imageUrl,
            newPath: relativeWebpPath,
            idCustomer: customer.data.id,
            urlPage: img.pageUrl,
            originalSize: statsOriginal.size,
            compressedSize: statsCompressed.size,
          }),
        );

        return {
          status: 'success',
          message: 'Image_downloaded_converted',
          data: {
            idPage: img.idPage,
            idImage: img.idImage,
            imageUrlWebp: `${process.env.SERVER_URL}${saved.newPath}`,
            oldImageUrl: img.imageUrl,
          },
        };
      }
    } catch (error) {
      console.error(
        `❌ Erreur de conversion pour ${img.imageUrl}`,
        error.message,
      );
      return null;
    } finally {
      try {
        const jpgExists = await fs
          .stat(jpgPath)
          .then(() => true)
          .catch(() => false);
        if (jpgExists) await fs.unlink(jpgPath);

        const webpExists = await fs
          .stat(webpPath)
          .then(() => true)
          .catch(() => false);
        if (!webpExists) {
          await fs.unlink(webpPath).catch(() => {});
        }
      } catch (cleanErr) {
        console.warn(
          `⚠️ Erreur lors du nettoyage des fichiers temporaires`,
          cleanErr.message,
        );
      }
    }
  }

  async boostAltImage(data: {
    pluginId: string;
    idPage: number;
    idImage: number;
    currentAlt: string;
    imageUrl: string;
    pageUrl: string;
  }): Promise<Data> {
    let consumed_alt = 0;
    const customer = await this.getCustomer(data.pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    if (customer.data.isFreemium) {
      return { status: 'error', message: 'Not_accessible_for_freemium' };
    }

    const result = await this.processImageAlt(customer.data, data);

    const decrement = await this.customerService.decrementTokens(data.pluginId, 'alt');
    if (decrement.status === 'success') {
      consumed_alt += 1;
    }

    console.log('consumed alt', consumed_alt);
    if (consumed_alt > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description: 0,
        consumed_keywords: 0,
        consumed_alt,
        consumed_webp: 0,
      });
    }

    return result;
  }

  async auditImages(
    pluginId: string,
    images: {
      idPage: number;
      idImage: number;
      currentAlt: string;
      imageUrl: string;
      pageUrl: string;
    }[],
  ): Promise<Data> {
    console.log('payload ===> ', images);
    let consumed_alt = 0;

    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    if (customer.data.isFreemium) {
      return { status: 'error', message: 'Not_accessible_for_freemium' };
    }

    const testOpenAI = await testOpenAIKey();

    if (!testOpenAI) {
      return { status: 'error', message: 'Error_with_openai' };
    }

    const results: any[] = [];

    for (const img of images) {
      console.log(`--- Traitement de ${img.imageUrl}`);
      await sleep(300);
      const result = await this.processImageAlt(customer.data, img);

      if (result.status === 'success') {
        const decrement = await this.customerService.decrementTokens(pluginId, 'alt');
        
        console.log('decrement', consumed_alt);
        if (decrement.status === 'success') {
          consumed_alt += 1;
        }

        results.push(result.data);
      }
    }

    console.log('results alt images ===>', results);
    
    console.log('consumed alt', consumed_alt);
    if (consumed_alt > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description: 0,
        consumed_keywords: 0,
        consumed_alt,
        consumed_webp: 0,
      });
    }

    return {
      status: 'success',
      message: 'Alternatives_images_generated',
      data: results.filter(Boolean),
    };
  }

  private async downloadAndConvertToBase64(imageUrl: string): Promise<string> {
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
          Referer: imageUrl,
        },
      });

      const base64 = Buffer.from(response.data).toString('base64');
      const mime = response.headers['content-type'];
      return `data:${mime};base64,${base64}`;
    } catch (error) {
      console.error('Image not downloaded *********************', error);
    }
  }

  private async analyzeImageAndSuggestAlt(
    imageBase64: string,
    currentAlt: string,
  ) {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Tu es un assistant qui vérifie si un texte alternatif (attribut alt) est pertinent pour une image. Réponds uniquement par la valeur de l'attribut alt si oui, sinon réponds directement par ta suggestion de la valeur alt`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Voici une image. Le texte alternatif actuel est : "${currentAlt}". Dis-moi s’il est pertinent. Sinon, Décris cette image de manière concise pour un attribut alt HTML (max 15 mots).`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64,
                },
              },
            ],
          },
        ],
        temperature: 0.5,
        max_tokens: 300,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY_V4}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const result = response.data?.choices?.[0]?.message?.content;
    return result;
  }

  private async analyzeSvgAndSuggestAlt(
    svgUrl: string,
  ): Promise<string | null> {
    try {
      const response = await axios.get(svgUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
          Accept: 'image/svg+xml,image/*,*/*;q=0.8',
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
          Referer: svgUrl, // utile si la ressource SVG est protégée
        },
      });

      const svgContent = response.data as string;

      // Recherche des balises utiles
      const titleMatch = svgContent.match(/<title>(.*?)<\/title>/);
      const descMatch = svgContent.match(/<desc>(.*?)<\/desc>/);
      const ariaLabelMatch = svgContent.match(/aria-label="(.*?)"/);
      const idMatch = svgContent.match(/id="(.*?)"/);

      const candidate =
        titleMatch?.[1] ||
        descMatch?.[1] ||
        ariaLabelMatch?.[1] ||
        idMatch?.[1];

      if (candidate) {
        return this.cleanText(candidate);
      }

      // 🆕 fallback sur le nom de fichier
      const filename = svgUrl.split('/').pop()?.replace('.svg', '') ?? '';
      if (filename) {
        return `Illustration d’un ${this.cleanText(filename)}`;
      }

      return 'Image vectorielle';
    } catch (error) {
      console.error('Erreur analyse SVG', error.message);
      return null;
    }
  }

  private cleanText(input: string): string {
    return input.replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  async converterImageJpgToWebp(data: {
    pluginId: string;
    idPage: number;
    idImage: number;
    imageUrl: string;
    pageUrl: string;
  }) {
    console.log('payload ====> ', data);
    let consumed_webp = 0;

    const customer = await this.getCustomer(data.pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    if (customer.data.isFreemium) {
      return { status: 'error', message: 'Not_accessible_for_freemium' };
    }

    const result = await this.convertSingleImage(data.pluginId, {
      idPage: data.idPage,
      idImage: data.idImage,
      imageUrl: data.imageUrl,
      pageUrl: data.pageUrl,
    });

    const decrement = await this.customerService.decrementTokens(data.pluginId, 'conversion');

    if (decrement.status === 'success') {
      consumed_webp += 1;
    }
    console.log('result ====> ', result);

    if (consumed_webp > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description: 0,
        consumed_keywords: 0,
        consumed_alt: 0,
        consumed_webp,
      });
    }

    return result;
  }

  async converterImagesJpgToWebp(
    pluginId: string,
    data: {
      idPage: number;
      idImage: number;
      imageUrl: string;
      pageUrl: string;
    }[],
  ) {
    console.log('payload ====> ', data);
    let consumed_webp = 0;

    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    if (customer.data.isFreemium) {
      return { status: 'error', message: 'Not_accessible_for_freemium' };
    }

    const results = [];
    for (const img of data) {
      await sleep(300);
      console.log(`--- Traitement de ${img.imageUrl}`);

      const result = await this.convertSingleImage(pluginId, img);
      if (result.status === 'success') {
        
        const decrement = await this.customerService.decrementTokens(pluginId, 'conversion');

        if (decrement.status === 'success') {
          consumed_webp += 1;
        }
        results.push(result.data);
      }
    }

    console.log('results ====> ', results);
    if (consumed_webp > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description: 0,
        consumed_keywords: 0,
        consumed_alt: 0,
        consumed_webp,
      });
    }

    return {
      status: 'success',
      message: 'Image_downloaded_converted',
      data: results,
    };
  }

  async getAllAltImages(search?: string): Promise<Data> {
    const whereCondition = search
      ? { customer: { website: ILike(`%${search}%`) } }
      : {};

    const altImages = await this.altImageRepo.find({
      where: whereCondition,
      relations: ['customer'],
    });

    return {
      status: 'success',
      message: 'Alt_images_retrieved',
      data: altImages,
    };
  }

  async countAltImageBoostedByPluginId(pluginId: string): Promise<number> {
    const altImages = await this.altImageRepo.count({
      where: {
        idCustomer: pluginId,
      },
    });

    return altImages;
  }

  async countConversionImageBoostedByPluginId(
    pluginId: string,
  ): Promise<number> {
    const conversionImages = await this.conversionImageRepo.count({
      where: {
        idCustomer: pluginId,
      },
    });

    return conversionImages;
  }

  async getAllAltImagesByCustomerId(pluginId: string): Promise<Data> {
    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    const altImages = await this.altImageRepo.find({
      where: { idCustomer: customer.data.id },
    });

    return {
      status: 'success',
      message: 'Alt_images_retrieved',
      data: altImages,
    };
  }

  async getAllAltImagesByCustomerIdAndImageId(
    pluginId: string,
    idImage: number,
  ): Promise<Data> {
    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    const altImages = await this.altImageRepo.findOne({
      where: { idCustomer: customer.data.id, idImage },
    });

    if (!altImages) {
      return { status: 'error', message: 'Alt_image_not_found' };
    }

    return {
      status: 'success',
      message: 'Alt_images_retrieved',
      data: altImages,
    };
  }

  async getAllConvertedImagesByCustomerId(pluginId: string): Promise<Data> {
    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    const convertedImages = await this.conversionImageRepo.find({
      where: { idCustomer: customer.data.id },
    });

    return {
      status: 'success',
      message: 'Converted_images_retrieved',
      data: convertedImages,
    };
  }

  async getAllConvertedImagesByCustomerIdAndImageId(
    pluginId: string,
    idImage: number,
  ): Promise<Data> {
    const customer = await this.getCustomer(pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    const convertedImages = await this.conversionImageRepo.findOne({
      where: { idCustomer: customer.data.id, idImage },
    });

    if (!convertedImages) {
      return { status: 'error', message: 'Converted_image_not_found' };
    }

    return {
      status: 'success',
      message: 'Converted_images_retrieved',
      data: convertedImages,
    };
  }

  async deleteFilesInUploadFolder(subFolder: string): Promise<string[]> {
    const basePath = process.cwd();
    const targetDir = path.join(basePath, 'public', 'uploads', subFolder);

    const files = await fs.readdir(targetDir);
    const deletedFiles: string[] = [];

    for (const file of files) {
      const filePath = path.join(targetDir, file);
      const stat = await fs.stat(filePath);
      if (stat.isFile()) {
        await fs.unlink(filePath);
        deletedFiles.push(file);
      }
    }

    return deletedFiles;
  }

  async getAllConvertedImages(search?: string): Promise<Data> {
    const whereCondition = search
      ? { customer: { website: ILike(`%${search}%`) } }
      : {};

    const convertedImages = await this.conversionImageRepo.find({
      where: whereCondition,
      relations: ['customer'],
    });

    return {
      status: 'success',
      message: 'Converted_images_retrieved',
      data: convertedImages,
    };
  }

  async suggestedAltImage(data: {
    pluginId: string;
    idPage: number;
    idImage: number;
    imageUrl: string;
  }): Promise<Data> {
    let consumed_alt = 0;
    const customer = await this.getCustomer(data.pluginId);
    if (!customer.data) {
      return { status: 'error', message: 'Customer_not_found' };
    }

    if (customer.data.isFreemium) {
      return { status: 'error', message: 'Not_accessible_for_freemium' };
    }

    const result = await this.processSuggestedImageAlt(data);

    const decrement = await this.customerService.decrementTokens(data.pluginId, 'alt');

    if (decrement.status === 'success') {
      consumed_alt += 1;
    }

    console.log('consumed alt', consumed_alt);
    if (consumed_alt > 0) {
      await this.tokenHistoryService.insertOrUpdateTokenHistory(customer.data.license.id, {
        consumed_title: 0,
        consumed_description: 0,
        consumed_keywords: 0,
        consumed_alt,
        consumed_webp: 0,
      });
    }

    return result;
  }

  private async processSuggestedImageAlt(image: {
    idPage: number;
    idImage: number;
    imageUrl: string;
  }): Promise<any> {
    const { idPage, idImage, imageUrl } = image;

    if (!imageUrl) {
      return {
        status: 'ignored',
        message: 'Image inline ou sans src',
        src: imageUrl,
      };
    }

    const isSvg =
      imageUrl.endsWith('.svg') || imageUrl.startsWith('data:image/svg+xml');
    const isDataUri = imageUrl.startsWith('data:');

    try {
      let suggestion: string | undefined;

      if (isSvg) {
        suggestion = await this.analyzeSvgAndSuggestAlt(imageUrl);
      } else if (isDataUri) {
        suggestion = await this.suggestedAnalyzeImageAndSuggestAlt(imageUrl);
      } else {
        const base64Image = await this.downloadAndConvertToBase64(imageUrl);
        suggestion = await this.suggestedAnalyzeImageAndSuggestAlt(base64Image);
      }

      if (!suggestion && !isSvg && !isDataUri) {
        return {
          status: 'error',
          src: imageUrl,
          message: 'Analyse_image_failed',
        };
      }

      return {
        status: 'success',
        message: 'Alternatives_images_generated',
        data: {
          idPage,
          idImage,
          src: imageUrl,
          altSuggested: suggestion
            .split('\n')
            .map((item) => item.replace(/^\d+\.\s*/, '')),
        },
      };
    } catch (error) {
      console.error(`Erreur pour l’image ${imageUrl}`, error.message);
      return {
        status: 'error',
        src: imageUrl,
        message: error.message,
      };
    }
  }

  private async suggestedAnalyzeImageAndSuggestAlt(imageBase64: string) {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Tu es un assistant qui suggère un texte alternatif (attribut alt) pertinent pour une image. Réponds directement par ta suggestion de la valeur alt`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Voici une image. Décris cette image de manière concise pour un attribut alt HTML (max 15 mots). Suggère 3 textes alternatifs.`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64,
                },
              },
            ],
          },
        ],
        temperature: 0.5,
        max_tokens: 300,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY_V4}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const result = response.data?.choices?.[0]?.message?.content;
    return result;
  }

  async updateAltImage(data: {
    pluginId: string;
    idPage: number;
    url: string;
    idImage: number;
    imageUrl: string;
    altImage: string;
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

      if (customer.data.isFreemium) {
        return { status: 'error', message: 'Not_accessible_for_freemium' };
      }

      const pageCustomer = await this.altImageRepo.findOne({
        where: { idCustomer: customer.data.id, idImage: data.idImage },
      });

      if (!pageCustomer) {
        await this.altImageRepo.save(
          this.altImageRepo.create({
            idPage: data.idPage,
            idImage: data.idImage,
            oldAltImage: undefined,
            newAltImage: data.altImage,
            idCustomer: customer.data.id,
            urlPage: data.url,
            imageUrl: data.imageUrl,
          }),
        );
        return {
          status: 'success',
          message: 'Alt_image_updated',
          data: {
            idPage: data.idPage,
            altImage: data.altImage,
          },
        };
      }

      await this.altImageRepo.save({
        ...pageCustomer,
        newAltImage: data.altImage,
      });

      return {
        status: 'success',
        message: 'Alt_image_updated',
        data: {
          idPage: data.idPage,
          altImage: data.altImage,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Alt_image_update_failed',
      };
    }
  }
}
