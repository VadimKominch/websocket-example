import { Injectable } from '@angular/core';
import { Client, IMessage, Message, Stomp } from '@stomp/stompjs';

import SockJS from 'sockjs-client';
import { Subject, Observable } from 'rxjs';

export interface ChatMessage {
  type: string;    // 'CHAT', 'JOIN', 'LEAVE'
  content: string;
  sender: string;
}

@Injectable({
  providedIn: 'root'
})
export class Ws {
  private stompClient!: Client;
  private connectionSubject = new Subject<boolean>();
  private messageSubject = new Subject<any>();
  
  public connection$ = this.connectionSubject.asObservable();
  public messages$ = this.messageSubject.asObservable();

  constructor() {
    this.initializeWebSocketConnection();
  }

  private initializeWebSocketConnection() {
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 5000,
      debug: (str) => { console.log(str); }
    });

    this.stompClient.onConnect = (frame) => {
      console.log('Connected to WebSocket');
      this.connectionSubject.next(true);
    };

    this.stompClient.onDisconnect = () => {
      console.log('Disconnected from WebSocket');
      this.connectionSubject.next(false);
    };

    this.stompClient.onStompError = (frame) => {
      console.error('STOMP error:', frame);
      this.connectionSubject.next(false);
    };

    this.stompClient.activate();
  }

  public subscribe(destination: string): Observable<any> {
    const subject = new Subject<any>();
    
    if (this.stompClient.connected) {
      this.stompClient.subscribe(destination, (message: IMessage) => {
        if (message.body) {
          try {
            const data = JSON.parse(message.body);
            subject.next(data);
            this.messageSubject.next({ destination, data });
          } catch (e) {
            subject.next(message.body);
            this.messageSubject.next({ destination, data: message.body });
          }
        }
      });
    } else {
      console.warn('WebSocket not connected. Cannot subscribe to:', destination);
    }
    
    return subject.asObservable();
  }

  public sendMessage(destination: string, message: any) {
    if (this.stompClient.connected) {
      this.stompClient.publish({
        destination,
        body: typeof message === 'string' ? message : JSON.stringify(message)
      });
    } else {
      console.warn('WebSocket not connected. Cannot send message to:', destination);
    }
  }

  public isConnected(): boolean {
    return this.stompClient?.connected || false;
  }

  public disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
    }
  }
}

@Injectable({
  providedIn: 'root'
})
export class ChatWebsocketService  {
  
  private stompClient!: Client;
  private messagesSubject = new Subject<ChatMessage>();
  private connectionSubject = new Subject<boolean>();
  messages$ = this.messagesSubject.asObservable();
  connection$ = this.connectionSubject.asObservable();

  constructor() {
    this.initializeWebSocketConnection();
  }


  private initializeWebSocketConnection() {
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'), // backend endpoint
      reconnectDelay: 5000, // auto-reconnect in 5s if connection lost
      debug: (str) => { console.log(str); }
    });

    this.stompClient.onConnect = (frame) => {
      console.log('Connected to WebSocket');
      this.connectionSubject.next(true);
      this.stompClient.subscribe('/topic/public', (message: IMessage) => {
        if (message.body) {
          const chatMessage: ChatMessage = JSON.parse(message.body);
          this.messagesSubject.next(chatMessage);
        }
      });
    };

    this.stompClient.onDisconnect = () => {
      console.log('Disconnected from WebSocket');
      this.connectionSubject.next(false);
    };

    this.stompClient.onStompError = (frame) => {
      console.error('STOMP error:', frame);
      this.connectionSubject.next(false);
    };

    this.stompClient.activate(); // <-- starts the connection
  }

    public sendMessage(chatMessage: ChatMessage) {
    if (this.stompClient.connected) {
      this.stompClient.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify(chatMessage)
      });
    }
  }

  public addUser(chatMessage: ChatMessage) {
    if (this.stompClient.connected) {
      this.stompClient.publish({
        destination: '/app/chat.addUser',
        body: JSON.stringify(chatMessage)
      });
    }
  }
}
