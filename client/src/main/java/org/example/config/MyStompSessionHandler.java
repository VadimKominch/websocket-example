package org.example.config;

import org.example.model.ChatMessage;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.stereotype.Component;

import java.lang.reflect.Type;

@Component
public class MyStompSessionHandler extends StompSessionHandlerAdapter {
    private StompSession session;
    @Override
    public void afterConnected(StompSession session, StompHeaders connectedHeaders) {
        System.out.println("Connected to WebSocket server");
        this.session = session;
        // Subscribe to a topic
        session.subscribe("/topic/public", this);

        // Send initial message
        session.send("/app/chat.sendMessage", new ChatMessage("JOIN", "", "SpringClient"));
    }

    @Override
    public void handleFrame(StompHeaders headers, Object payload) {
        System.out.println("Received: " + ((ChatMessage)payload).toString());
    }

    @Override
    public Type getPayloadType(StompHeaders headers) {
        return ChatMessage.class;
    }

    @Override
    public void handleTransportError(StompSession session, Throwable exception) {
        System.err.println("Transport error: " + exception.getMessage());
    }

    public void sendMessage(ChatMessage message) {
        if (session != null && session.isConnected()) {
            session.send("/app/chat.sendMessage", message);
            System.out.println("Sent: " + message.getContent());
        } else {
            System.err.println("Cannot send message, session not connected");
        }
    }
}
