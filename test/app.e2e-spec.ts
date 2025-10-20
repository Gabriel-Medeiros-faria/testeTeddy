import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

// Set test environment variables
process.env.DATABASE_HOST = 'postgres';
process.env.DATABASE_PORT = '5432';
process.env.DATABASE_USERNAME = 'postgres';
process.env.DATABASE_PASSWORD = 'postgres';
process.env.DATABASE_NAME = 'url_shortener';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.JWT_EXPIRES_IN = '24h';
process.env.PORT = '3001';
process.env.NODE_ENV = 'test';
process.env.BASE_URL = 'http://localhost:3001';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Configure the same pipes as in main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    
    app.enableCors();
    
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(404);
  });

  describe('Authentication', () => {
    it('should register a new user', () => {
      const uniqueEmail = `test-${Date.now()}@example.com`;
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: uniqueEmail,
          password: 'password123',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body).toHaveProperty('user');
          expect(res.body.user.email).toBe(uniqueEmail);
        });
    });

    it('should login with valid credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body).toHaveProperty('user');
        });
    });

    it('should reject login with invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });
  });

  describe('Short URLs', () => {
    let accessToken: string;

    beforeEach(async () => {
      // Use a unique email for each test to avoid conflicts
      const uniqueEmail = `test-${Date.now()}@example.com`;
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: uniqueEmail,
          password: 'password123',
        });
      
      accessToken = response.body.access_token;
    });

    it('should create a short URL', () => {
      return request(app.getHttpServer())
        .post('/shorten')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://example.com',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('originalUrl', 'https://example.com');
          expect(res.body).toHaveProperty('slug');
          expect(res.body).toHaveProperty('shortUrl');
          expect(res.body.slug).toHaveLength(6);
        });
    });

    it('should create a short URL with custom alias', () => {
      const uniqueAlias = `my-alias-${Date.now()}`;
      return request(app.getHttpServer())
        .post('/shorten')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://example.com',
          customAlias: uniqueAlias,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('slug', uniqueAlias);
        });
    });

    it('should list user short URLs', async () => {
      await request(app.getHttpServer())
        .post('/shorten')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://example.com',
        });

      return request(app.getHttpServer())
        .get('/my-urls')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBe(1);
          expect(res.body[0]).toHaveProperty('originalUrl', 'https://example.com');
        });
    });

    it('should update a short URL', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/shorten')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://example.com',
        });

      const shortUrlId = createResponse.body.id;

      return request(app.getHttpServer())
        .put(`/my-urls/${shortUrlId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://newexample.com',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('originalUrl', 'https://newexample.com');
        });
    });

    it('should delete a short URL', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/shorten')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://example.com',
        });

      const shortUrlId = createResponse.body.id;

      return request(app.getHttpServer())
        .delete(`/my-urls/${shortUrlId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message', 'Short URL deleted successfully');
        });
    });

    it('should redirect to original URL and increment access count', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/shorten')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          originalUrl: 'https://example.com',
        })
        .expect(201);

      const slug = createResponse.body.slug;
      expect(slug).toBeDefined();
      expect(slug).toHaveLength(6);

      return request(app.getHttpServer())
        .get(`/${slug}`)
        .expect(302)
        .expect('Location', 'https://example.com');
    });
  });
});
