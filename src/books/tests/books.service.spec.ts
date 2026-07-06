import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BooksService } from '../books.service';
import { Book } from '../schemas/book.schema';

describe('BooksService', () => {
  let service: BooksService;

  const mockBookModel = {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    constructor: jest.fn(),
    save: jest.fn(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: getModelToken(Book.name),
          useValue: mockBookModel,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new book', async () => {
      const createBookDto = {
        title: 'Война и мир',
        authors: 'Лев Толстой',
        description: 'Роман-эпопея',
        favorite: false,
      };

      const expectedBook = {
        _id: 'some-id',
        ...createBookDto,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSave = jest.fn().mockResolvedValue(expectedBook);
      const mockModel = jest.fn().mockImplementation(() => ({
        save: mockSave,
      }));
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          BooksService,
          {
            provide: getModelToken(Book.name),
            useValue: mockModel, // ← используем mockModel
          },
        ],
      }).compile();

      service = module.get<BooksService>(BooksService);

      const result = await service.create(createBookDto);

      expect(result).toEqual(expectedBook);
      expect(mockSave).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all books', async () => {
      const expectedBooks = [
        { _id: '1', title: 'Book 1', authors: 'Author 1' },
        { _id: '2', title: 'Book 2', authors: 'Author 2' },
      ];

      mockBookModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(expectedBooks),
      });

      const result = await service.findAll();

      expect(result).toEqual(expectedBooks);
      expect(mockBookModel.find).toHaveBeenCalled();
    });

    it('should return empty array when no books found', async () => {
      mockBookModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      const result = await service.findAll();

      expect(result).toEqual([]);
      expect(mockBookModel.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a book by id', async () => {
      const id = 'some-id';
      const expectedBook = {
        _id: id,
        title: 'Война и мир',
        authors: 'Лев Толстой',
      };

      mockBookModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(expectedBook),
      });

      const result = await service.findOne(id);

      expect(result).toEqual(expectedBook);
      expect(mockBookModel.findById).toHaveBeenCalledWith(id);
    });

    it('should return null if book not found', async () => {
      const id = 'non-existent-id';

      mockBookModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.findOne(id);

      expect(result).toBeNull();
      expect(mockBookModel.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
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

      mockBookModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(expectedBook),
      });

      const result = await service.update(id, updateBookDto);

      expect(result).toEqual(expectedBook);
      expect(mockBookModel.findByIdAndUpdate).toHaveBeenCalledWith(
        id,
        updateBookDto,
        { new: true },
      );
    });

    it('should return null if book not found for update', async () => {
      const id = 'non-existent-id';
      const updateBookDto = {
        title: 'New Title',
      };

      mockBookModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.update(id, updateBookDto);

      expect(result).toBeNull();
      expect(mockBookModel.findByIdAndUpdate).toHaveBeenCalledWith(
        id,
        updateBookDto,
        { new: true },
      );
    });
  });

  describe('remove', () => {
    it('should delete a book', async () => {
      const id = 'some-id';
      const expectedResult = { message: 'ok' };

      mockBookModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: id }),
      });

      const result = await service.remove(id);

      expect(result).toEqual(expectedResult);
      expect(mockBookModel.findByIdAndDelete).toHaveBeenCalledWith(id);
    });

    it('should return message ok even if book not found', async () => {
      const id = 'non-existent-id';
      const expectedResult = { message: 'ok' };

      mockBookModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.remove(id);

      expect(result).toEqual(expectedResult);
      expect(mockBookModel.findByIdAndDelete).toHaveBeenCalledWith(id);
    });
  });
});
