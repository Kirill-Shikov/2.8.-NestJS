import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
  WsException,
} from '@nestjs/websockets';
import { UsePipes, ValidationPipe } from '@nestjs/common';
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

  handleConnection(@ConnectedSocket() client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(@ConnectedSocket() client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('getAllComments')
  async handleGetAllComments(
    @ConnectedSocket() client: Socket,
    @MessageBody() bookId: string,
  ) {
    try {
      const comments = await this.commentsService.findAllByBookId(bookId);
      client.emit('commentsList', comments);
    } catch (error) {
      client.emit('error', { message: 'Ошибка при получении комментариев' });
    }
  }

  @SubscribeMessage('addComment')
  @UsePipes(
    new ValidationPipe({
      exceptionFactory: (errors) => new WsException(errors),
      transform: true,
      whitelist: true,
    }),
  )
  async handleAddComment(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: CreateCommentDto,
  ) {
    try {
      const newComment = await this.commentsService.create(data);
      this.server.emit('commentAdded', newComment);
      return { success: true, comment: newComment };
    } catch (error) {
      throw new WsException('Ошибка при добавлении комментария');
    }
  }
}
