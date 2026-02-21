import { useEffect, useState, useCallback } from 'react';
import { useRemoteContextBus } from './RemoteContextProvider';

/**
 * Hook to subscribe to and publish remote context
 * 
 * @param {string} channel - The channel name to subscribe to
 * @param {*} initialValue - Initial value for the context (defaults to current bus state)
 * @param {string} source - Optional identifier for the publisher
 * @param {boolean} replayLast - Whether to replay the last message on subscribe
 * @returns {[value, setValue]} Tuple of [current value, setter function]
 */
export function useRemoteContext(channel, initialValue = null, source = 'unknown', replayLast = true) {
    const bus = useRemoteContextBus();

    // Attempt to get initial value from bus state store if not provided
    const [value, setValue] = useState(() => {
        const busState = bus.getState(channel);
        return busState !== undefined ? busState : initialValue;
    });

    useEffect(() => {
        // Subscribe to channel
        const unsubscribe = bus.subscribe(
            channel,
            (payload, metadata) => {
                setValue(payload);
            },
            { source, replayLast }
        );

        // Cleanup on unmount
        return unsubscribe;
    }, [bus, channel, source, replayLast]);

    // Publish function
    const publish = useCallback(
        (newValue) => {
            bus.publish(channel, newValue, source);
            setValue(newValue);
        },
        [bus, channel, source]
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
 */
export function useRemoteContextSubscribe(channel, initialValue = null, replayLast = true) {
    const bus = useRemoteContextBus();

    const [value, setValue] = useState(() => {
        const busState = bus.getState(channel);
        return busState !== undefined ? busState : initialValue;
    });

    useEffect(() => {
        const unsubscribe = bus.subscribe(
            channel,
            (payload) => {
                setValue(payload);
            },
            { source: 'subscriber', replayLast }
        );

        return unsubscribe;
    }, [bus, channel, replayLast]);

    return value;
}

/**
 * Hook to only publish to remote context (write-only)
 * 
 * @param {string} channel - The channel name to publish to
 * @param {string} source - Optional identifier for the publisher
 * @returns {Function} Publish function
 */
export function useRemoteContextPublish(channel, source = 'unknown') {
    const bus = useRemoteContextBus();

    return useCallback(
        (value) => {
            bus.publish(channel, value, source);
        },
        [bus, channel, source]
    );
}

export default useRemoteContext;
