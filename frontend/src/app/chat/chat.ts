import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ChatMessage, ChatWebsocketService } from '../ws';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  
  messages: ChatMessage[] = [];
  newMessage: string = '';
  username: string = '';
  hasJoined: boolean = false;
  isConnected: boolean = false;

  constructor(private chatService: ChatWebsocketService) {}

  ngOnInit(): void {
    this.chatService.messages$.subscribe(msg => {
      this.messages.push(msg);
      // Auto-scroll to bottom when new message arrives
      setTimeout(() => this.scrollToBottom(), 100);
    });
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  joinChat() {
    if (this.username.trim()) {
      this.hasJoined = true;
      this.isConnected = true; // Connected to chat when joined
      this.chatService.addUser({ type: 'JOIN', sender: this.username.trim(), content: '' });
    }
  }

  sendMessage() {
    if (this.newMessage.trim()) {
      this.chatService.sendMessage({ 
        type: 'CHAT', 
        sender: this.username, 
        content: this.newMessage 
      });
      this.newMessage = '';
    }
  }

  leaveChat() {
    this.chatService.sendMessage({ 
      type: 'LEAVE', 
      sender: this.username, 
      content: '' 
    });
    this.username = '';
    this.hasJoined = false;
    this.isConnected = false; // Disconnected from chat when left
    this.messages = [];
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }


  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      // Ignore scroll errors
    }
  }
}
