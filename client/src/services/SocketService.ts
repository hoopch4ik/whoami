import io, { Socket } from 'socket.io-client';

interface ICallback {
  event: string;
  func: (...args: any[]) => void;
}

interface ISendCallback<A=any> {
  event: string;
  data:any;
  ack:((data:A) => void) | null;
}

class __SocketService {
  private static instance: __SocketService | null = null;
  private socket: Socket | null = null;
  private callbacks: ICallback[] = [];
  private sendCallbacks: ISendCallback[] = [];
  private connectCallbacks: (() => void)[] = [];
  private disconnectCallbacks: (() => void)[] = [];
  private isConnected = false;

  // Singleton: всегда один экземпляр
  public static getInstance(): __SocketService {
    if (!__SocketService.instance) {
      __SocketService.instance = new __SocketService();
    }
    return __SocketService.instance;
  }

  private constructor() {
    // Приватный конструктор — нельзя создать через new
  }

  public connect(handshake: Record<string, any> = {}): void {
    if (this.socket?.connected) return;

    this.socket = io('http://localhost:3000/gateway', {
      auth: handshake,
    });

    this.socket.on('connect', () => {
      console.log('Connected to server, socket ID:', this.socket?.id);
      this.isConnected = true;

      // Очистим старые слушатели, чтобы избежать дублирования
      this.callbacks.forEach(({ event }) => {
        this.socket?.off(event); // Удаляем старые, если были
      });

      // Подписываемся заново
      this.callbacks.forEach(({ event, func }) => {
        this.socket?.on(event, func);
      });


      // Отправляем события
      this.sendCallbacks.forEach(({ event, data, ack }) => {
        if (ack) {
          this.socket?.emit(event, data, ack);
        } else {
          this.socket?.emit(event, data);
        }
      });


      this.connectCallbacks.forEach(cb => cb());
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected = false;
      this.disconnectCallbacks.forEach(cb => cb());
    });
  }

  public disconnect(): void {
    if (this.socket) {
      // Сначала отписываемся от всех событий
      this.callbacks.forEach(({ event }) => {
        this.socket?.off(event);
      });
      this.socket.disconnect();
      this.socket = null;
    }
  }

  public onConnect(cb: () => void): void {
    this.connectCallbacks.push(cb);
  }

  public onDisconnect(cb: () => void): void {
    this.disconnectCallbacks.push(cb);
  }

  public isMySocket(id: string): boolean {
    return this.socket?.id === id;
  }

  public sendMessage<A = any, T = any>(event: string, payload: A, ack:((data:T) => void)|null = null): void {
    if (this.socket?.connected) {
      if (ack) {
        this.socket.emit(event, payload, ack);
      } else {
        this.socket.emit(event, payload);
      }
    } else {
      this.sendCallbacks.push({event, data:payload, ack});
    }
  }

  public subscribeMessage(event: string, func: (...args: any[]) => void): () => void {
    this.callbacks.push({ event, func });
    // Если уже подключены — сразу подписываемся
    if (this.socket?.connected) {
      this.socket.on(event, func);
    }

    // Возвращаем функцию для отписки
    return () => {
      this.callbacks = this.callbacks.filter(cb => !(cb.event === event && cb.func === func));
      this.socket?.off(event, func);
    };
  }

  public get connected(): boolean {
    return this.isConnected;
  }
}

export interface ISocketService extends __SocketService {};
export const socketService = __SocketService.getInstance();