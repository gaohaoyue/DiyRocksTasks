import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';

@Component({
  selector: 'app-word-stream',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './word-stream.component.html',
  styleUrls: ['./word-stream.component.css'],
})
export class WordStreamComponent implements OnDestroy {
  currentWord = '(press Start)';
  isConnected = false;

  private stompClient: Client | null = null;
  private subscription: StompSubscription | null = null;

  connectAndStart(): void {
    if (this.isConnected) {
      return;
    }

    // Use the browser's native WebSocket implementation
    this.stompClient = new Client({
      webSocketFactory: () => new WebSocket('ws://localhost:8080/ws'),
      reconnectDelay: 5000,
    });

    this.stompClient.onConnect = () => {
      this.isConnected = true;

      // Subscribe to the topic that the backend broadcasts to
      this.subscription = this.stompClient!.subscribe(
        '/topic/words',
        (message: IMessage) => {
          this.currentWord = message.body;
        }
      );

      // Trigger the backend "API endpoint" to start the loop
      this.stompClient!.publish({
        destination: '/app/start',
        body: '',
      });
    };

    this.stompClient.onStompError = (frame) => {
      console.error('STOMP error:', frame.headers['message'], frame.body);
    };

    this.stompClient.onWebSocketError = (event) => {
      console.error('WebSocket error:', event);
    };

    this.stompClient.activate();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.stompClient?.deactivate();
  }
}
