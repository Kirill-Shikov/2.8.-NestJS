import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  BookComment,
  BookCommentDocument,
} from './schemas/book-comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(BookComment.name)
    private commentModel: Model<BookCommentDocument>,
  ) {}

  async create(createCommentDto: CreateCommentDto): Promise<BookComment> {
    const comment = new this.commentModel(createCommentDto);
    return comment.save();
  }

  async findAllByBookId(bookId: string): Promise<BookComment[]> {
    return this.commentModel.find({ bookId }).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<BookComment | null> {
    return this.commentModel.findById(id).exec();
  }

  async update(id: string, comment: string): Promise<BookComment | null> {
    return this.commentModel
      .findByIdAndUpdate(id, { comment }, { new: true })
      .exec();
  }

  async remove(id: string): Promise<{ message: string }> {
    await this.commentModel.findByIdAndDelete(id).exec();
    return { message: 'ok' };
  }
}
