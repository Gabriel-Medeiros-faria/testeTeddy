import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { ShortUrlsService } from './short-urls.service';
import { ShortUrl } from './entities/short-url.entity';
import { CreateShortUrlDto, UpdateShortUrlDto } from './dto/short-url.dto';
import { User } from '../users/entities/user.entity';

describe('ShortUrlsService', () => {
  let service: ShortUrlsService;
  let repository: Repository<ShortUrl>;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    password: 'hashedPassword',
    createdAt: new Date(),
    updatedAt: new Date(),
    shortUrls: [],
  };

  const mockShortUrl: ShortUrl = {
    id: '1',
    originalUrl: 'https://example.com',
    slug: 'abc123',
    accessCount: 0,
    userId: '1',
    user: mockUser,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    softDelete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShortUrlsService,
        {
          provide: getRepositoryToken(ShortUrl),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ShortUrlsService>(ShortUrlsService);
    repository = module.get<Repository<ShortUrl>>(getRepositoryToken(ShortUrl));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a short URL with random slug', async () => {
      const createDto: CreateShortUrlDto = {
        originalUrl: 'https://example.com',
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockShortUrl);
      mockRepository.save.mockResolvedValue(mockShortUrl);

      const result = await service.create(createDto, mockUser);

      expect(mockRepository.create).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockShortUrl);
    });

    it('should create a short URL with custom alias', async () => {
      const createDto: CreateShortUrlDto = {
        originalUrl: 'https://example.com',
        customAlias: 'my-alias',
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockShortUrl);
      mockRepository.save.mockResolvedValue(mockShortUrl);

      const result = await service.create(createDto, mockUser);

      expect(mockRepository.create).toHaveBeenCalledWith({
        originalUrl: 'https://example.com',
        slug: 'my-alias',
        user: mockUser,
      });
      expect(result).toEqual(mockShortUrl);
    });

    it('should throw ConflictException when custom alias already exists', async () => {
      const createDto: CreateShortUrlDto = {
        originalUrl: 'https://example.com',
        customAlias: 'existing-alias',
      };

      mockRepository.findOne.mockResolvedValue(mockShortUrl);

      await expect(service.create(createDto, mockUser)).rejects.toThrow(ConflictException);
    });

    it('should throw BadRequestException for invalid custom alias', async () => {
      const createDto: CreateShortUrlDto = {
        originalUrl: 'https://example.com',
        customAlias: 'Invalid Alias!',
      };

      await expect(service.create(createDto, mockUser)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAllByUser', () => {
    it('should return all short URLs for a user', async () => {
      const shortUrls = [mockShortUrl];
      mockRepository.find.mockResolvedValue(shortUrls);

      const result = await service.findAllByUser('1');

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { userId: '1' },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(shortUrls);
    });
  });

  describe('findOne', () => {
    it('should return a short URL by id and user id', async () => {
      mockRepository.findOne.mockResolvedValue(mockShortUrl);

      const result = await service.findOne('1', '1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1', userId: '1' },
      });
      expect(result).toEqual(mockShortUrl);
    });

    it('should throw NotFoundException when short URL not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1', '1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a short URL', async () => {
      const updateDto: UpdateShortUrlDto = {
        originalUrl: 'https://newexample.com',
      };

      const updatedShortUrl = { ...mockShortUrl, originalUrl: 'https://newexample.com' };

      jest.spyOn(service, 'findOne').mockResolvedValue(mockShortUrl);
      mockRepository.save.mockResolvedValue(updatedShortUrl);

      const result = await service.update('1', updateDto, '1');

      expect(service.findOne).toHaveBeenCalledWith('1', '1');
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(updatedShortUrl);
    });
  });

  describe('remove', () => {
    it('should soft delete a short URL', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockShortUrl);
      mockRepository.softDelete.mockResolvedValue({ affected: 1 });

      await service.remove('1', '1');

      expect(service.findOne).toHaveBeenCalledWith('1', '1');
      expect(mockRepository.softDelete).toHaveBeenCalledWith('1');
    });
  });

  describe('findBySlug', () => {
    it('should return a short URL by slug', async () => {
      mockRepository.findOne.mockResolvedValue(mockShortUrl);

      const result = await service.findBySlug('abc123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { slug: 'abc123' },
        withDeleted: false,
      });
      expect(result).toEqual(mockShortUrl);
    });

    it('should throw NotFoundException when slug not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findBySlug('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('incrementAccessCount', () => {
    it('should increment access count for a short URL', async () => {
      const updatedShortUrl = { ...mockShortUrl, accessCount: 1 };

      jest.spyOn(service, 'findBySlug').mockResolvedValue(mockShortUrl);
      mockRepository.save.mockResolvedValue(updatedShortUrl);

      const result = await service.incrementAccessCount('abc123');

      expect(service.findBySlug).toHaveBeenCalledWith('abc123');
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockShortUrl,
        accessCount: 1,
      });
      expect(result).toEqual(updatedShortUrl);
    });
  });
});


