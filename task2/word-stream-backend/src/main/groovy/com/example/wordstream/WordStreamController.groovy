package com.example.wordstream

import org.springframework.messaging.handler.annotation.MessageMapping
import org.springframework.stereotype.Controller

@Controller
class WordStreamController {

    private final WordStreamService wordStreamService

    WordStreamController(WordStreamService wordStreamService) {
        this.wordStreamService = wordStreamService
    }

    /**
     * WebSocket/STOMP endpoint:
     * Client sends to destination "/app/start" to begin the loop.
     */
    @MessageMapping("/start")
    void startStream() {
        wordStreamService.start()
    }
}
