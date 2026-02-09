import React, { createContext, useContext, useEffect, useState } from 'react';
import remoteContextBus from './RemoteContextBus';

/**
 * React Context for Remote Context Bus
 */
const RemoteContext = createContext(null);

/**
 * RemoteContextProvider - Wraps the application to enable remote context
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 * @param {boolean} props.debug - Enable debug logging
 */
export function RemoteContextProvider({ children, debug = false }) {
    const [bus] = useState(() => {
        remoteContextBus.setDebugMode(debug);
        return remoteContextBus;
    });

    useEffect(() => {
        // Update debug mode if it changes
        bus.setDebugMode(debug);
    }, [debug, bus]);

    return (
        <RemoteContext.Provider value={bus}>
            {children}
        </RemoteContext.Provider>
    );
}

/**
 * Hook to access the remote context bus
 * @returns {RemoteContextBus} The remote context bus instance
 */
export function useRemoteContextBus() {
    const bus = useContext(RemoteContext);

    if (!bus) {
        // Fallback to global bus if provider not found
        // This allows micro-frontends to work independently
        return remoteContextBus;
    }

    return bus;
}

export default RemoteContextProvider;
