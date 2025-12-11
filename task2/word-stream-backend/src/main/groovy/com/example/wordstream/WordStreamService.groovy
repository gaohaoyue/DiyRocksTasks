package com.example.wordstream

import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Service

import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.ScheduledFuture
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

@Service
class WordStreamService {

    private static final List<String> WORDS = ['cat', 'dog', 'mouse', 'horse', 'fox']

    private final SimpMessagingTemplate messagingTemplate
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor()
    private final AtomicBoolean running = new AtomicBoolean(false)
    private ScheduledFuture<?> currentTask
    private final Random random = new Random()

    WordStreamService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate
    }

    void start() {
        // start only once; ignore further "start" calls
        if (running.compareAndSet(false, true)) {
            currentTask = scheduler.scheduleAtFixedRate({
                String word = WORDS[random.nextInt(WORDS.size())]
                // broadcast to everyone subscribed to /topic/words
                messagingTemplate.convertAndSend("/topic/words", word)
            }, 0, 5, TimeUnit.SECONDS)
        }
    }

    void stop() {
        if (running.compareAndSet(true, false)) {
            currentTask?.cancel(true)
            currentTask = null
        }
    }
}
