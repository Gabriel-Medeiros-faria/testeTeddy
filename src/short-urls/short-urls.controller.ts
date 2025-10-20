import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Request,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ShortUrlsService } from './short-urls.service';
import { CreateShortUrlDto, UpdateShortUrlDto } from './dto/short-url.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../users/entities/user.entity';

@ApiTags('Short URLs')
@Controller()
export class ShortUrlsController {
  constructor(private readonly shortUrlsService: ShortUrlsService) {}

  @Post('shorten')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new short URL' })
  @ApiResponse({ status: 201, description: 'Short URL created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid URL or alias format' })
  @ApiResponse({ status: 409, description: 'Custom alias already exists' })
  async create(@Body() createShortUrlDto: CreateShortUrlDto, @Request() req) {
    const user: User = req.user;
    const shortUrl = await this.shortUrlsService.create(createShortUrlDto, user);
    
    return {
      id: shortUrl.id,
      originalUrl: shortUrl.originalUrl,
      slug: shortUrl.slug,
      shortUrl: `${process.env.BASE_URL}/${shortUrl.slug}`,
      accessCount: shortUrl.accessCount,
      createdAt: shortUrl.createdAt,
    };
  }

  @Get('my-urls')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all short URLs for authenticated user' })
  @ApiResponse({ status: 200, description: 'List of user short URLs' })
  async findAllByUser(@Request() req) {
    const user: User = req.user;
    const shortUrls = await this.shortUrlsService.findAllByUser(user.id);
    
    return shortUrls.map(shortUrl => ({
      id: shortUrl.id,
      originalUrl: shortUrl.originalUrl,
      slug: shortUrl.slug,
      shortUrl: `${process.env.BASE_URL}/${shortUrl.slug}`,
      accessCount: shortUrl.accessCount,
      createdAt: shortUrl.createdAt,
      updatedAt: shortUrl.updatedAt,
    }));
  }

  @Put('my-urls/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a short URL' })
  @ApiResponse({ status: 200, description: 'Short URL updated successfully' })
  @ApiResponse({ status: 404, description: 'Short URL not found' })
  async update(
    @Param('id') id: string,
    @Body() updateShortUrlDto: UpdateShortUrlDto,
    @Request() req,
  ) {
    const user: User = req.user;
    const shortUrl = await this.shortUrlsService.update(id, updateShortUrlDto, user.id);
    
    return {
      id: shortUrl.id,
      originalUrl: shortUrl.originalUrl,
      slug: shortUrl.slug,
      shortUrl: `${process.env.BASE_URL}/${shortUrl.slug}`,
      accessCount: shortUrl.accessCount,
      updatedAt: shortUrl.updatedAt,
    };
  }

  @Delete('my-urls/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a short URL (soft delete)' })
  @ApiResponse({ status: 200, description: 'Short URL deleted successfully' })
  @ApiResponse({ status: 404, description: 'Short URL not found' })
  async remove(@Param('id') id: string, @Request() req) {
    const user: User = req.user;
    await this.shortUrlsService.remove(id, user.id);
    return { message: 'Short URL deleted successfully' };
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Redirect to original URL and increment access count' })
  @ApiResponse({ status: 302, description: 'Redirect to original URL' })
  @ApiResponse({ status: 404, description: 'Short URL not found' })
  async redirect(@Param('slug') slug: string, @Res() res: Response) {
    // Skip reserved routes
    const reservedRoutes = ['health', 'docs', 'auth', 'api'];
    if (reservedRoutes.includes(slug)) {
      return res.status(404).json({ message: 'Not found' });
    }
    
    const shortUrl = await this.shortUrlsService.incrementAccessCount(slug);
    return res.redirect(HttpStatus.FOUND, shortUrl.originalUrl);
  }
}
