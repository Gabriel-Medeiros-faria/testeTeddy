export class SlugGenerator {
  private static readonly BASE62_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  private static readonly SLUG_LENGTH = 6;

  static generateRandomSlug(): string {
    let slug = '';
    for (let i = 0; i < this.SLUG_LENGTH; i++) {
      slug += this.BASE62_CHARS.charAt(
        Math.floor(Math.random() * this.BASE62_CHARS.length),
      );
    }
    return slug;
  }

  static isValidCustomAlias(alias: string): boolean {
    const customAliasRegex = /^[a-z0-9_-]{3,30}$/;
    return customAliasRegex.test(alias);
  }

  static isValidGeneratedSlug(slug: string): boolean {
    const generatedSlugRegex = /^[A-Za-z0-9]{6}$/;
    return generatedSlugRegex.test(slug);
  }

  static normalizeUrl(url: string): string {
    return url.trim();
  }

  static isReservedSlug(slug: string): boolean {
    const reservedSlugs = ['auth', 'docs', 'api', 'admin', 'login', 'register'];
    return reservedSlugs.includes(slug.toLowerCase());
  }
}


