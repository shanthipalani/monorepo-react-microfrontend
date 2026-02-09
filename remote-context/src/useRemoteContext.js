import { useEffect, useState, useCallback } from 'react';
import { useRemoteContextBus } from './RemoteContextProvider';

/**
 * Hook to subscribe to and publish remote context
 * 
 * @param {string} channel - The channel name to subscribe to
 * @param {*} initialValue - Initial value for the context
 * @param {boolean} replayLast - Whether to replay the last message on subscribe
 * @returns {[value, setValue]} Tuple of [current value, setter function]
 * 
 * @example
 * // Subscribe to user profile context
 * const [user, setUser] = useRemoteContext('user:profile', null);
 * 
 * // Update user profile (publishes to all subscribers)
 * setUser({ name: 'John', role: 'admin' });
 */
export function useRemoteContext(channel, initialValue = null, replayLast = true) {
    const bus = useRemoteContextBus();
    const [value, setValue] = useState(initialValue);

    useEffect(() => {
        // Subscribe to channel
        const unsubscribe = bus.subscribe(
            channel,
            (payload) => {
                setValue(payload);
            },
            replayLast
        );

        // Cleanup on unmount
        return unsubscribe;
    }, [bus, channel, replayLast]);

    // Publish function
    const publish = useCallback(
        (newValue) => {
            bus.publish(channel, newValue);
            setValue(newValue);
        },
        [bus, channel]
    );

    return [value, publish];
}

/**
 * Hook to only subscribe to remote context (read-only)
 * 
 * @param {string} channel - The channel name to subscribe to
 * @param {*} initialValue - Initial value for the context
 * @param {boolean} replayLast - Whether to replay the last message on subscribe
 * @returns {*} Current value
 * 
 * @example
 * // Subscribe to pricing selection (read-only)
 * const selectedPlan = useRemoteContextSubscribe('pricing:selection');
 */
export function useRemoteContextSubscribe(channel, initialValue = null, replayLast = true) {
    const bus = useRemoteContextBus();
    const [value, setValue] = useState(initialValue);

    useEffect(() => {
        const unsubscribe = bus.subscribe(
            channel,
            (payload) => {
                setValue(payload);
            },
            replayLast
        );

        return unsubscribe;
    }, [bus, channel, replayLast]);

    return value;
}

/**
 * Hook to only publish to remote context (write-only)
 * 
 * @param {string} channel - The channel name to publish to
 * @returns {Function} Publish function
 * 
 * @example
 * // Publish to theme channel
 * const publishTheme = useRemoteContextPublish('app:theme');
 * publishTheme({ mode: 'dark' });
 */
export function useRemoteContextPublish(channel) {
    const bus = useRemoteContextBus();

    return useCallback(
        (value) => {
            bus.publish(channel, value);
        },
        [bus, channel]
    );
}

export default useRemoteContext;
