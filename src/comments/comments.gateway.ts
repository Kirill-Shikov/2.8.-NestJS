import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class CommentsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(private commentsService: CommentsService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('getAllComments')
  async handleGetAllComments(client: Socket, bookId: string) {
    try {
      const comments = await this.commentsService.findAllByBookId(bookId);
      client.emit('commentsList', comments);
    } catch (error) {
      client.emit('error', { message: 'Ошибка при получении комментариев' });
    }
  }

  @SubscribeMessage('addComment')
  async handleAddComment(client: Socket, data: CreateCommentDto) {
    try {
      const newComment = await this.commentsService.create(data);
      this.server.emit('commentAdded', newComment);
      return { success: true, comment: newComment };
    } catch (error) {
      return { success: false, error: 'Ошибка при добавлении комментария' };
    }
  }
}
