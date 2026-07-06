import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentsService } from './comments.service';
import { CommentsGateway } from './comments.gateway';
import { CommentsController } from './comments.controller';
import { BookComment, BookCommentSchema } from './schemas/book-comment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BookComment.name, schema: BookCommentSchema },
    ]),
  ],
  controllers: [CommentsController], // ← теперь работает
  providers: [CommentsService, CommentsGateway],
  exports: [CommentsService],
})
export class CommentsModule {}
