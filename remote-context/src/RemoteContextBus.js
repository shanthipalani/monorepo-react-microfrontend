/**
 * RemoteContextBus - Core pub/sub event bus for cross-bundle communication
 * 
 * Features:
 * - Event subscription/unsubscription
 * - Message broadcasting across bundles
 * - Race condition handling for late-loading bundles
 * - Message replay for new subscribers
 * - Debug logging capabilities
 */

class RemoteContextBus {
    constructor() {
        this.subscribers = new Map(); // channel -> Set of callbacks
        this.messageHistory = new Map(); // channel -> array of messages
        this.debugMode = false;
        this.maxHistorySize = 10; // Keep last 10 messages per channel

        // Make bus globally accessible for cross-bundle communication
        if (typeof globalThis.window !== 'undefined') {
            if (globalThis.__REMOTE_CONTEXT_BUS__) {
                // Return existing instance to ensure singleton
                return globalThis.__REMOTE_CONTEXT_BUS__;
            }
            globalThis.__REMOTE_CONTEXT_BUS__ = this;
            this.log('RemoteContextBus initialized');
        }

    }

    /**
     * Subscribe to a context channel
     * @param {string} channel - The channel name (e.g., 'user:profile', 'pricing:selection')
     * @param {Function} callback - Function to call when messages are published
     * @param {boolean} replayLast - Whether to replay the last message immediately
     * @returns {Function} Unsubscribe function
     */
    subscribe(channel, callback, replayLast = true) {
        if (!this.subscribers.has(channel)) {
            this.subscribers.set(channel, new Set());
        }

        this.subscribers.get(channel).add(callback);
        this.log(`Subscribed to channel: ${channel}`);

        // Replay last message if requested (handles race conditions)
        if (replayLast && this.messageHistory.has(channel)) {
            const history = this.messageHistory.get(channel);
            if (history.length > 0) {
                const lastMessage = history[history.length - 1];
                this.log(`Replaying last message on ${channel}:`, lastMessage);
                setTimeout(() => callback(lastMessage.payload), 0);
            }
        }

        // Return unsubscribe function
        return () => {
            const channelSubscribers = this.subscribers.get(channel);
            if (channelSubscribers) {
                channelSubscribers.delete(callback);
                this.log(`Unsubscribed from channel: ${channel}`);
            }
        };
    }

    /**
     * Publish a message to a context channel
     * @param {string} channel - The channel name
     * @param {*} payload - The message payload
     */
    publish(channel, payload) {
        this.log(`Publishing to ${channel}:`, payload);

        // Store in history
        if (!this.messageHistory.has(channel)) {
            this.messageHistory.set(channel, []);
        }

        const history = this.messageHistory.get(channel);
        history.push({
            payload,
            timestamp: Date.now(),
        });

        // Limit history size
        if (history.length > this.maxHistorySize) {
            history.shift();
        }

        // Notify all subscribers
        const channelSubscribers = this.subscribers.get(channel);
        if (channelSubscribers && channelSubscribers.size > 0) {
            channelSubscribers.forEach(callback => {
                try {
                    callback(payload);
                } catch (error) {
                    console.error(`Error in subscriber callback for ${channel}:`, error);
                }
            });
        } else {
            this.log(`No subscribers for channel: ${channel}`);
        }
    }

    /**
     * Get message history for a channel
     * @param {string} channel - The channel name
     * @returns {Array} Array of historical messages
     */
    getHistory(channel) {
        return this.messageHistory.get(channel) || [];
    }

    /**
     * Get all active channels
     * @returns {Array} Array of channel names
     */
    getChannels() {
        return Array.from(this.subscribers.keys());
    }

    /**
     * Get subscriber count for a channel
     * @param {string} channel - The channel name
     * @returns {number} Number of subscribers
     */
    getSubscriberCount(channel) {
        const channelSubscribers = this.subscribers.get(channel);
        return channelSubscribers ? channelSubscribers.size : 0;
    }

    /**
     * Enable/disable debug logging
     * @param {boolean} enabled - Whether to enable debug mode
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        this.log(`Debug mode ${enabled ? 'enabled' : 'disabled'}`);
    }

    /**
     * Clear all subscribers and history
     */
    clear() {
        this.subscribers.clear();
        this.messageHistory.clear();
        this.log('Bus cleared');
    }

    /**
     * Internal logging method
     */
    log(...args) {
        if (this.debugMode) {
            console.log('[RemoteContextBus]', ...args);
        }
    }
}

// Export singleton instance
export const remoteContextBus = new RemoteContextBus();
export default remoteContextBus;
