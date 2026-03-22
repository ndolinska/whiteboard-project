package org.example.whiteboardproject;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
@RestController
public class WhiteboardController {
    private final List<DrawMessage> history = new CopyOnWriteArrayList<>();
    @MessageMapping("/draw")
    @SendTo("/topic/canvas")
    public DrawMessage handleDrawMessage(DrawMessage message) {
        history.add(message);
        return message;
    }
    @GetMapping("/history")
    public List<DrawMessage> getWhiteboardHistory() {
        return history;
    }
}