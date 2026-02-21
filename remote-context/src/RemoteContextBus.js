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
    const stateStore = new Map(); // channel -> last published value
    let debugMode = false;
    const maxHistorySize = 10; // Keep last 10 messages per channel

    const log = (...args) => {
        if (debugMode) {
            console.log('[RemoteContextBus]', ...args);
        }
    };

    /**
     * Subscribe to a context channel
     * @param {string} channel - The channel name
     * @param {function} callback - The callback function
     * @param {object} options - { source, replayLast }
     */
    const subscribe = (channel, callback, options = { source: 'unknown', replayLast: true }) => {
        const { source, replayLast } = options;

        if (!subscribers.has(channel)) {
            subscribers.set(channel, new Map());
        }

        const channelSubscribers = subscribers.get(channel);

        // Generate a unique subscription ID
        const subId = `${source}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

        channelSubscribers.set(subId, {
            callback,
            source,
            timestamp: Date.now()
        });

        // Leak Detection: Max Listeners Warning
        if (channelSubscribers.size > 20) {
            console.warn(`[RemoteContextBus] Warning: Possible memory leak detected on channel "${channel}". ${channelSubscribers.size} subscribers detected.`);
        }

        log(`Subscribed to ${channel} (Source: ${source}, ID: ${subId})`);

        // Replay last message if requested
        if (replayLast) {
            const lastValue = stateStore.get(channel);
            const history = messageHistory.get(channel);
            const lastMessage = history && history.length > 0 ? history[history.length - 1] : null;

            if (lastValue !== undefined) {
                const metadata = lastMessage ? { source: lastMessage.source, timestamp: lastMessage.timestamp, id: lastMessage.id } : { source: 'replayed', timestamp: Date.now() };
                setTimeout(() => callback(lastValue, metadata), 0);
            }
        }

        // Return unsubscribe function
        return () => {
            const currentSubscribers = subscribers.get(channel);
            if (currentSubscribers) {
                currentSubscribers.delete(subId);
                log(`Unsubscribed from ${channel} (ID: ${subId})`);
            }
        };
    };

    /**
     * Publish a message to a context channel
     * @param {string} channel - The channel name
     * @param {*} payload - The message payload
     * @param {string} source - Optional source identifier (e.g., 'pricing', 'container')
     */
    const publish = (channel, payload, source = 'unknown') => {
        log(`Publishing to ${channel} from ${source}:`, payload);

        // Update state store
        stateStore.set(channel, payload);

        // Store in history
        if (!messageHistory.has(channel)) {
            messageHistory.set(channel, []);
        }

        const history = messageHistory.get(channel);
        history.push({
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            payload,
            source,
            timestamp: Date.now(),
        });

        // Limit history size
        if (history.length > maxHistorySize) {
            history.shift();
        }

        // Notify all subscribers
        const channelSubscribers = subscribers.get(channel);
        if (channelSubscribers && channelSubscribers.size > 0) {
            const metadata = { source, timestamp: Date.now(), id: `${Date.now()}-${Math.random()}` };
            channelSubscribers.forEach(sub => {
                try {
                    sub.callback(payload, metadata);
                } catch (error) {
                    console.error(`Error in subscriber callback for ${channel}:`, error);
                }
            });
        } else {
            log(`No subscribers for channel: ${channel}`);
        }
    };

    /**
     * Get the current state (last published value) for a channel
     * @param {string} channel - The channel name
     * @returns {*} Current value or undefined
     */
    const getState = (channel) => stateStore.get(channel);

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
     * Get detailed breakdown of subscribers for debugging leaks
     */
    const getDetailedSubscribers = (channel) => {
        const channelSubscribers = subscribers.get(channel);
        if (!channelSubscribers) return [];
        return Array.from(channelSubscribers.entries()).map(([id, info]) => ({
            id,
            source: info.source,
            timestamp: info.timestamp
        }));
    };

    /**
     * Enable/disable debug logging
     */
    const setDebugMode = (enabled) => {
        debugMode = enabled;
        log(`Debug mode ${enabled ? 'enabled' : 'disabled'}`);
    };

    /**
     * Clear all subscribers, history, and state
     */
    const clear = () => {
        subscribers.clear();
        messageHistory.clear();
        stateStore.clear();
        log('Bus cleared');
    };

    return {
        subscribe,
        publish,
        getState,
        getHistory,
        getChannels,
        getSubscriberCount,
        getDetailedSubscribers,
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
