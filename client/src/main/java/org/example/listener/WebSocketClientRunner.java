package org.example.listener;

import org.example.config.MyStompSessionHandler;
import org.example.model.ChatMessage;
import org.springframework.boot.CommandLineRunner;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.stereotype.Component;
import org.springframework.util.concurrent.ListenableFuture;
import org.springframework.web.socket.messaging.WebSocketStompClient;

import java.util.Scanner;

@Component
public class WebSocketClientRunner implements CommandLineRunner {

    private final WebSocketStompClient stompClient;
    private final MyStompSessionHandler sessionHandler;

    public WebSocketClientRunner(WebSocketStompClient stompClient, MyStompSessionHandler sessionHandler) {
        this.stompClient = stompClient;
        this.sessionHandler = sessionHandler;
    }

    @Override
    public void run(String... args) throws Exception {
        String url = "http://localhost:8080/ws";
        ListenableFuture<StompSession> futureSession = stompClient.connect(url, sessionHandler);
        Thread.sleep(1000);
        sessionHandler.sendMessage(new ChatMessage("CHAT", "content", "Spring boot client"));
        futureSession.addCallback(
                session -> {
                    System.out.println("Connected to WebSocket server!");
                    startCmdLoop(session, sessionHandler); // Start CLI loop
                },
                ex -> System.err.println("Failed to connect: " + ex.getMessage())
        );
    }

    private static void startCmdLoop(StompSession session, MyStompSessionHandler handler) {
        Scanner scanner = new Scanner(System.in);
        System.out.println("Type messages to send to WebSocket (type 'exit' to quit):");

        while (true) {
            String input = scanner.nextLine().trim();
            if ("exit".equalsIgnoreCase(input)) {
                System.out.println("Exiting...");
                session.disconnect();
                break;
            }

            if (!input.isEmpty() && session.isConnected()) {
                handler.sendMessage(new ChatMessage("CHAT", "SpringClient", input));
            } else if (!session.isConnected()) {
                System.out.println("WebSocket is not connected. Try again later.");
            }
        }
    }
}
