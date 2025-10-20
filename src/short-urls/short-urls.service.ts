import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShortUrl } from './entities/short-url.entity';
import { CreateShortUrlDto, UpdateShortUrlDto } from './dto/short-url.dto';
import { SlugGenerator } from './utils/slug-generator.util';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ShortUrlsService {
  constructor(
    @InjectRepository(ShortUrl)
    private shortUrlsRepository: Repository<ShortUrl>,
  ) {}

  async create(createShortUrlDto: CreateShortUrlDto, user?: User): Promise<ShortUrl> {
    const normalizedUrl = SlugGenerator.normalizeUrl(createShortUrlDto.originalUrl);

    if (createShortUrlDto.customAlias) {
      if (!SlugGenerator.isValidCustomAlias(createShortUrlDto.customAlias)) {
        throw new BadRequestException('Invalid custom alias format');
      }

      if (SlugGenerator.isReservedSlug(createShortUrlDto.customAlias)) {
        throw new BadRequestException('Custom alias is reserved');
      }

      const existingShortUrl = await this.shortUrlsRepository.findOne({
        where: { slug: createShortUrlDto.customAlias },
        withDeleted: false,
      });

      if (existingShortUrl) {
        throw new ConflictException('Custom alias already exists');
      }

      const shortUrl = this.shortUrlsRepository.create({
        originalUrl: normalizedUrl,
        slug: createShortUrlDto.customAlias,
        user,
      });

      return this.shortUrlsRepository.save(shortUrl);
    }

    let slug: string;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      slug = SlugGenerator.generateRandomSlug();
      attempts++;

      if (attempts > maxAttempts) {
        throw new Error('Unable to generate unique slug after maximum attempts');
      }
    } while (await this.slugExists(slug));

    const shortUrl = this.shortUrlsRepository.create({
      originalUrl: normalizedUrl,
      slug,
      user,
    });

    return this.shortUrlsRepository.save(shortUrl);
  }

  async findAllByUser(userId: string): Promise<ShortUrl[]> {
    return this.shortUrlsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<ShortUrl> {
    const shortUrl = await this.shortUrlsRepository.findOne({
      where: { id, userId },
    });

    if (!shortUrl) {
      throw new NotFoundException('Short URL not found');
    }

    return shortUrl;
  }

  async update(id: string, updateShortUrlDto: UpdateShortUrlDto, userId: string): Promise<ShortUrl> {
    const shortUrl = await this.findOne(id, userId);
    
    const normalizedUrl = SlugGenerator.normalizeUrl(updateShortUrlDto.originalUrl);
    
    shortUrl.originalUrl = normalizedUrl;
    
    return this.shortUrlsRepository.save(shortUrl);
  }

  async remove(id: string, userId: string): Promise<void> {
    const shortUrl = await this.findOne(id, userId);
    await this.shortUrlsRepository.softDelete(shortUrl.id);
  }

  async findBySlug(slug: string): Promise<ShortUrl> {
    const shortUrl = await this.shortUrlsRepository.findOne({
      where: { slug },
      withDeleted: false,
    });

    if (!shortUrl) {
      throw new NotFoundException('Short URL not found');
    }

    return shortUrl;
  }

  async incrementAccessCount(slug: string): Promise<ShortUrl> {
    const shortUrl = await this.findBySlug(slug);
    shortUrl.accessCount += 1;
    return this.shortUrlsRepository.save(shortUrl);
  }

  private async slugExists(slug: string): Promise<boolean> {
    const existingShortUrl = await this.shortUrlsRepository.findOne({
      where: { slug },
      withDeleted: false,
    });
    return !!existingShortUrl;
  }
}


