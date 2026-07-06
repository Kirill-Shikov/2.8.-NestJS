import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BookDocument = Book & Document;

@Schema({ timestamps: true })
export class Book {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  authors: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ default: false })
  favorite: boolean;

  @Prop({ default: '' })
  fileCover: string;

  @Prop({ default: '' })
  fileName: string;

  @Prop({ default: '' })
  fileBook: string;
}

export const BookSchema = SchemaFactory.createForClass(Book);
