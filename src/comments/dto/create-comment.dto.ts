import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty({ message: 'bookId не может быть пустым' })
  bookId: string;

  @IsString()
  @IsNotEmpty({ message: 'Комментарий не может быть пустым' })
  comment: string;
}
