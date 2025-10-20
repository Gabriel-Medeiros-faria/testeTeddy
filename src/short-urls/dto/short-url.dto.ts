import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl, IsOptional, Matches, Length } from 'class-validator';

export class CreateShortUrlDto {
  @ApiProperty({ example: 'https://example.com/very-long-url' })
  @IsUrl({}, { message: 'Must be a valid URL' })
  originalUrl: string;

  @ApiProperty({ 
    example: 'my-custom-alias', 
    required: false,
    description: 'Custom alias (3-30 characters, lowercase letters, numbers, hyphens, underscores)'
  })
  @IsOptional()
  @IsString()
  @Length(3, 30)
  @Matches(/^[a-z0-9_-]+$/, { 
    message: 'Alias must contain only lowercase letters, numbers, hyphens, and underscores' 
  })
  customAlias?: string;
}

export class UpdateShortUrlDto {
  @ApiProperty({ example: 'https://example.com/new-url' })
  @IsUrl({}, { message: 'Must be a valid URL' })
  originalUrl: string;
}


