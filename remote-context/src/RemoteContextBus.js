/**
 * createRemoteContextBus - Core pub/sub event bus for cross-bundle communication
 * 
 * Features:
 * - Event subscription/unsubscription
 * - Message broadcasting across bundles
 * - Race condition handling for late-loading bundles
 * - Message replay for new subscribers
 * - Debug logging capabilities
 */
const createRemoteContextBus = () => {
    // Shared state in closure
    const subscribers = new Map(); // channel -> Set of callbacks
    const messageHistory = new Map(); // channel -> array of messages
    let debugMode = false;
    const maxHistorySize = 10; // Keep last 10 messages per channel

    const log = (...args) => {
        if (debugMode) {
            console.log('[RemoteContextBus]', ...args);
        }
    };

    /**
     * Subscribe to a context channel
     */
    const subscribe = (channel, callback, replayLast = true) => {
        if (!subscribers.has(channel)) {
            subscribers.set(channel, new Set());
        }

        subscribers.get(channel).add(callback);
        log(`Subscribed to channel: ${channel}`);

        // Replay last message if requested (handles race conditions)
        if (replayLast && messageHistory.has(channel)) {
            const history = messageHistory.get(channel);
            if (history.length > 0) {
                const lastMessage = history[history.length - 1];
                log(`Replaying last message on ${channel}:`, lastMessage);
                setTimeout(() => callback(lastMessage.payload), 0);
            }
        }

        // Return unsubscribe function
        return () => {
            const channelSubscribers = subscribers.get(channel);
            if (channelSubscribers) {
                channelSubscribers.delete(callback);
                log(`Unsubscribed from channel: ${channel}`);
            }
        };
    };

    /**
     * Publish a message to a context channel
     */
    const publish = (channel, payload) => {
        log(`Publishing to ${channel}:`, payload);

        // Store in history
        if (!messageHistory.has(channel)) {
            messageHistory.set(channel, []);
        }

        const history = messageHistory.get(channel);
        history.push({
            payload,
            timestamp: Date.now(),
        });

        // Limit history size
        if (history.length > maxHistorySize) {
            history.shift();
        }

        // Notify all subscribers
        const channelSubscribers = subscribers.get(channel);
        if (channelSubscribers && channelSubscribers.size > 0) {
            channelSubscribers.forEach(callback => {
                try {
                    callback(payload);
                } catch (error) {
                    console.error(`Error in subscriber callback for ${channel}:`, error);
                }
            });
        } else {
            log(`No subscribers for channel: ${channel}`);
        }
    };

    /**
     * Get message history for a channel
     */
    const getHistory = (channel) => messageHistory.get(channel) || [];

    /**
     * Get all active channels
     */
    const getChannels = () => Array.from(subscribers.keys());

    /**
     * Get subscriber count for a channel
     */
    const getSubscriberCount = (channel) => {
        const channelSubscribers = subscribers.get(channel);
        const count = channelSubscribers ? channelSubscribers.size : 0;
        log(`Subscriber count for ${channel}:`, count);
        return count;
    };

    /**
     * Enable/disable debug logging
     */
    const setDebugMode = (enabled) => {
        debugMode = enabled;
        log(`Debug mode ${enabled ? 'enabled' : 'disabled'}`);
    };

    /**
     * Clear all subscribers and history
     */
    const clear = () => {
        subscribers.clear();
        messageHistory.clear();
        log('Bus cleared');
    };

    return {
        subscribe,
        publish,
        getHistory,
        getChannels,
        getSubscriberCount,
        setDebugMode,
        clear
    };
};

// Singleton instance wrapper with global access
const getRemoteContextBus = () => {
    if (typeof globalThis.window !== 'undefined') {
        if (!globalThis.__REMOTE_CONTEXT_BUS__) {
            globalThis.__REMOTE_CONTEXT_BUS__ = createRemoteContextBus();
            console.log('[RemoteContextBus] Singleton initialized');
        }
        return globalThis.__REMOTE_CONTEXT_BUS__;
    }
    return createRemoteContextBus();
};

export const remoteContextBus = getRemoteContextBus();
export default remoteContextBus;

/**
 * Multiple event based will be a roblem
 * 
 * Problem statement
 * 
 * Story telling
 * 
 * Have comedy element
 * 
 * How GC works in javascript - (show memory leak)
 * 
 * Show performance
 * 
 * Show visual data in terms of numbers
 * 
 * 
 */