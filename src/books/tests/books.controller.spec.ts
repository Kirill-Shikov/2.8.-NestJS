import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { BooksController } from '../books.controller';
import { BooksService } from '../books.service';
import { CreateBookDto } from '../dto/create-book.dto';

describe('BooksController (e2e)', () => {
  let app: INestApplication;

  const mockBooksService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: mockBooksService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  describe('POST /books', () => {
    it('should create a new book', async () => {
      const createBookDto: CreateBookDto = {
        title: 'Война и мир',
        authors: 'Лев Толстой',
        description: 'Роман-эпопея',
        favorite: false,
      };

      const expectedBook = {
        _id: 'some-id',
        ...createBookDto,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      };

      const now = new Date().toISOString();
      mockBooksService.create.mockResolvedValue({
        _id: 'some-id',
        ...createBookDto,
        createdAt: now,
        updatedAt: now,
      });

      const response = await request(app.getHttpServer())
        .post('/books')
        .send(createBookDto)
        .expect(201);

      expect(response.body).toMatchObject({
        _id: 'some-id',
        title: createBookDto.title,
        authors: createBookDto.authors,
        description: createBookDto.description,
        favorite: createBookDto.favorite,
      });
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
      expect(mockBooksService.create).toHaveBeenCalledWith(createBookDto);
    });
  });
  describe('GET /books', () => {
    it('should return all books', async () => {
      const expectedBooks = [
        { _id: '1', title: 'Book 1', authors: 'Author 1' },
        { _id: '2', title: 'Book 2', authors: 'Author 2' },
      ];

      mockBooksService.findAll.mockResolvedValue(expectedBooks);

      const response = await request(app.getHttpServer())
        .get('/books')
        .expect(200);

      expect(response.body).toEqual(expectedBooks);
      expect(mockBooksService.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no books found', async () => {
      mockBooksService.findAll.mockResolvedValue([]);

      const response = await request(app.getHttpServer())
        .get('/books')
        .expect(200);

      expect(response.body).toEqual([]);
      expect(mockBooksService.findAll).toHaveBeenCalled();
    });
  });

  describe('GET /books/:id', () => {
    it('should return a book by id', async () => {
      const id = 'some-id';
      const expectedBook = {
        _id: id,
        title: 'Война и мир',
        authors: 'Лев Толстой',
      };

      mockBooksService.findOne.mockResolvedValue(expectedBook);

      const response = await request(app.getHttpServer())
        .get(`/books/${id}`)
        .expect(200);

      expect(response.body).toEqual(expectedBook);
      expect(mockBooksService.findOne).toHaveBeenCalledWith(id);
    });

    it('should return 404 if book not found', async () => {
      const id = 'non-existent-id';

      mockBooksService.findOne.mockResolvedValue(null);

      await request(app.getHttpServer()).get(`/books/${id}`).expect(404);
    });
  });

  describe('PUT /books/:id', () => {
    it('should update a book', async () => {
      const id = 'some-id';
      const updateBookDto = {
        title: 'Война и мир. Том 1',
      };
      const expectedBook = {
        _id: id,
        title: 'Война и мир. Том 1',
        authors: 'Лев Толстой',
        description: 'Роман-эпопея',
        favorite: false,
      };

      mockBooksService.update.mockResolvedValue(expectedBook);

      const response = await request(app.getHttpServer())
        .put(`/books/${id}`)
        .send(updateBookDto)
        .expect(200);

      expect(response.body).toEqual(expectedBook);
      expect(mockBooksService.update).toHaveBeenCalledWith(id, updateBookDto);
    });

    it('should return 404 if book not found for update', async () => {
      const id = 'non-existent-id';
      const updateBookDto = {
        title: 'New Title',
      };

      mockBooksService.update.mockResolvedValue(null);

      await request(app.getHttpServer())
        .put(`/books/${id}`)
        .send(updateBookDto)
        .expect(404);
    });
  });

  describe('DELETE /books/:id', () => {
    it('should delete a book', async () => {
      const id = 'some-id';
      const expectedResult = { message: 'ok' };

      mockBooksService.remove.mockResolvedValue(expectedResult);

      await request(app.getHttpServer()).delete(`/books/${id}`).expect(200);
    });

    it('should return 200 even if book not found', async () => {
      const id = 'non-existent-id';
      const expectedResult = { message: 'ok' };

      mockBooksService.remove.mockResolvedValue(expectedResult);

      await request(app.getHttpServer()).delete(`/books/${id}`).expect(200);
    });
  });
});
