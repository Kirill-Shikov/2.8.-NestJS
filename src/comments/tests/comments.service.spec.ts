import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { CommentsService } from '../comments.service';
import { BookComment } from '../schemas/book-comment.schema';
import { CreateCommentDto } from '../dto/create-comment.dto';

describe('CommentsService', () => {
  let service: CommentsService;

  const mockCommentModel = {
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      }),
    }),
    findById: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    findByIdAndUpdate: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    findByIdAndDelete: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    }),
    save: jest.fn(),
  };

  const mockModelConstructor = jest.fn().mockImplementation((dto) => ({
    ...dto,
    save: jest.fn().mockResolvedValue({
      _id: 'some-id',
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  }));

  beforeEach(async () => {
    // Объединяем мок конструктора и методы
    const mockModel = Object.assign(mockModelConstructor, mockCommentModel);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        {
          provide: getModelToken(BookComment.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new comment', async () => {
      const createCommentDto: CreateCommentDto = {
        bookId: '1',
        comment: 'Great book!',
      };
      const result = await service.create(createCommentDto);
      expect(result).toMatchObject({
        _id: 'some-id',
        bookId: '1',
        comment: 'Great book!',
      });
    });
  });

  describe('findAllByBookId', () => {
    it('should return all comments for a book', async () => {
      const expectedComments = [
        { _id: '1', bookId: '1', comment: 'Great!' },
        { _id: '2', bookId: '1', comment: 'Awesome!' },
      ];

      mockCommentModel.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(expectedComments),
        }),
      });

      const result = await service.findAllByBookId('1');
      expect(result).toEqual(expectedComments);
    });
  });

  describe('findOne', () => {
    it('should return a comment by id', async () => {
      const expectedComment = { _id: '1', bookId: '1', comment: 'Great!' };
      mockCommentModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(expectedComment),
      });

      const result = await service.findOne('1');
      expect(result).toEqual(expectedComment);
    });

    it('should return null if comment not found', async () => {
      mockCommentModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.findOne('non-existent-id');
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a comment', async () => {
      const id = 'some-id';
      const newComment = 'Updated comment';
      const expectedComment = { _id: id, bookId: '1', comment: newComment };

      mockCommentModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(expectedComment),
      });

      const result = await service.update(id, newComment);
      expect(result).toEqual(expectedComment);
    });
  });

  describe('remove', () => {
    it('should delete a comment', async () => {
      mockCommentModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'some-id' }),
      });

      const result = await service.remove('some-id');
      expect(result).toEqual({ message: 'ok' });
    });
  });
});
