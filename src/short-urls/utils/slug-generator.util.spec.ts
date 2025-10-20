import { SlugGenerator } from './slug-generator.util';

describe('SlugGenerator', () => {
  describe('generateRandomSlug', () => {
    it('should generate a slug with exactly 6 characters', () => {
      const slug = SlugGenerator.generateRandomSlug();
      expect(slug).toHaveLength(6);
    });

    it('should generate a slug with only base62 characters', () => {
      const slug = SlugGenerator.generateRandomSlug();
      const base62Regex = /^[A-Za-z0-9]{6}$/;
      expect(slug).toMatch(base62Regex);
    });

    it('should generate different slugs on multiple calls', () => {
      const slug1 = SlugGenerator.generateRandomSlug();
      const slug2 = SlugGenerator.generateRandomSlug();
      expect(slug1).not.toBe(slug2);
    });
  });

  describe('isValidCustomAlias', () => {
    it('should return true for valid custom aliases', () => {
      const validAliases = [
        'abc',
        'my-alias',
        'test_123',
        'valid-alias-123',
        'a'.repeat(30),
      ];

      validAliases.forEach(alias => {
        expect(SlugGenerator.isValidCustomAlias(alias)).toBe(true);
      });
    });

    it('should return false for invalid custom aliases', () => {
      const invalidAliases = [
        'ab', // too short
        'a'.repeat(31), // too long
        'Invalid', // uppercase
        'invalid!', // special characters
        'invalid space', // spaces
        'invalid@alias', // @ symbol
      ];

      invalidAliases.forEach(alias => {
        expect(SlugGenerator.isValidCustomAlias(alias)).toBe(false);
      });
    });
  });

  describe('isValidGeneratedSlug', () => {
    it('should return true for valid generated slugs', () => {
      const validSlugs = ['abc123', 'ABC123', 'aBc123', '123456'];

      validSlugs.forEach(slug => {
        expect(SlugGenerator.isValidGeneratedSlug(slug)).toBe(true);
      });
    });

    it('should return false for invalid generated slugs', () => {
      const invalidSlugs = [
        'abc12', // too short
        'abc1234', // too long
        'abc-123', // contains hyphen
        'abc_123', // contains underscore
        'abc 123', // contains space
      ];

      invalidSlugs.forEach(slug => {
        expect(SlugGenerator.isValidGeneratedSlug(slug)).toBe(false);
      });
    });
  });

  describe('normalizeUrl', () => {
    it('should trim whitespace from URLs', () => {
      const urlWithSpaces = '  https://example.com  ';
      const normalized = SlugGenerator.normalizeUrl(urlWithSpaces);
      expect(normalized).toBe('https://example.com');
    });

    it('should not modify URLs without whitespace', () => {
      const url = 'https://example.com';
      const normalized = SlugGenerator.normalizeUrl(url);
      expect(normalized).toBe('https://example.com');
    });
  });

  describe('isReservedSlug', () => {
    it('should return true for reserved slugs', () => {
      const reservedSlugs = ['auth', 'docs', 'api', 'admin', 'login', 'register'];

      reservedSlugs.forEach(slug => {
        expect(SlugGenerator.isReservedSlug(slug)).toBe(true);
      });
    });

    it('should return true for reserved slugs regardless of case', () => {
      expect(SlugGenerator.isReservedSlug('AUTH')).toBe(true);
      expect(SlugGenerator.isReservedSlug('Docs')).toBe(true);
    });

    it('should return false for non-reserved slugs', () => {
      const nonReservedSlugs = ['test', 'my-alias', 'abc123', 'custom'];

      nonReservedSlugs.forEach(slug => {
        expect(SlugGenerator.isReservedSlug(slug)).toBe(false);
      });
    });
  });
});


