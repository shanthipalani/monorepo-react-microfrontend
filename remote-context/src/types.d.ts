/**
 * TypeScript type definitions for Remote Context
 */

export interface RemoteContextMessage {
    payload: any;
    timestamp: number;
}

export type SubscriberCallback = (payload: any) => void;
export type UnsubscribeFunction = () => void;

export interface RemoteContextBus {
    subscribe(channel: string, callback: SubscriberCallback, replayLast?: boolean): UnsubscribeFunction;
    publish(channel: string, payload: any): void;
    getHistory(channel: string): RemoteContextMessage[];
    getChannels(): string[];
    getSubscriberCount(channel: string): number;
    setDebugMode(enabled: boolean): void;
    clear(): void;
}

export interface RemoteContextProviderProps {
    children: React.ReactNode;
    debug?: boolean;
}

// Common context channels
export type ContextChannel =
    | 'user:profile'
    | 'app:theme'
    | 'pricing:selection'
    | 'testimonials:filter'
    | string; // Allow custom channels

// Common payload types
export interface UserProfile {
    name: string;
    email?: string;
    role?: string;
    preferences?: Record<string, any>;
}

export interface ThemeContext {
    mode: 'light' | 'dark';
    primaryColor?: string;
}

export interface PricingSelection {
    plan: 'free' | 'pro' | 'enterprise';
    billingCycle?: 'monthly' | 'yearly';
    features?: string[];
}

export interface TestimonialsFilter {
    plan?: string;
    industry?: string;
    rating?: number;
}
