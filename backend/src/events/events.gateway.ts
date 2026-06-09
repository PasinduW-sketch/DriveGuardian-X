import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000'],
    credentials: true,
  },
  namespace: '/ws',
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients: Map<string, Socket> = new Map();

  handleConnection(client: Socket) {
    this.connectedClients.set(client.id, client);
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(client: Socket, payload: { room: string }) {
    client.join(payload.room);
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(client: Socket, payload: { room: string }) {
    client.leave(payload.room);
  }

  emitMonitoringData(driverId: string, data: any) {
    this.server?.to(`driver:${driverId}`).emit('monitoring', data);
  }

  async emitAlert(data: any) {
    this.server?.emit('alert', {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  emitRiskUpdate(driverId: string, data: any) {
    this.server?.to(`driver:${driverId}`).emit('risk-update', data);
  }

  emitLocationUpdate(driverId: string, data: any) {
    this.server?.to(`driver:${driverId}`).emit('location', data);
  }
}
