import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShortUrlsService } from './short-urls.service';
import { ShortUrlsController } from './short-urls.controller';
import { ShortUrl } from './entities/short-url.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShortUrl])],
  controllers: [ShortUrlsController],
  providers: [ShortUrlsService],
  exports: [ShortUrlsService],
})
export class ShortUrlsModule {}


