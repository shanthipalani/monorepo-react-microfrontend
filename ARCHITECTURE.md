# Remote Context Architecture

## Overview

Remote contexts enable seamless state sharing across independently deployed micro-frontends using a lightweight pub/sub model while preserving the familiar React developer experience.

## Core Components

### 1. RemoteContextBus

The event bus is the heart of the remote context system. It provides:

- **Global Singleton**: Ensures single instance across all bundles
- **Channel-based Communication**: Namespaced message routing
- **Message History**: Replay mechanism for late-loading bundles
- **Subscriber Management**: Automatic cleanup and memory management

#### Implementation Details

```javascript
class RemoteContextBus {
  constructor() {
    this.subscribers = new Map(); // channel -> Set<callback>
    this.messageHistory = new Map(); // channel -> Array<message>
    
    // Singleton pattern using globalThis
    if (globalThis.__REMOTE_CONTEXT_BUS__) {
      return globalThis.__REMOTE_CONTEXT_BUS__;
    }
    globalThis.__REMOTE_CONTEXT_BUS__ = this;
  }
}
```

**Why globalThis?**
- Works across different bundle contexts
- Survives hot module replacement
- Compatible with all modern browsers

### 2. Message Replay Mechanism

One of the key innovations is handling race conditions when bundles load at different times.

#### The Problem

```
Timeline:
T0: Container loads, publishes user:profile
T1: Pricing bundle starts loading
T2: Pricing bundle ready, subscribes to user:profile
    ❌ Missed the initial message!
```

#### The Solution

```javascript
subscribe(channel, callback, replayLast = true) {
  // Add subscriber
  this.subscribers.get(channel).add(callback);
  
  // Replay last message if available
  if (replayLast && this.messageHistory.has(channel)) {
    const lastMessage = this.messageHistory.get(channel).slice(-1)[0];
    setTimeout(() => callback(lastMessage.payload), 0);
  }
}
```

**Benefits:**
- Late-loading bundles receive current state
- No manual synchronization required
- Configurable per subscription

### 3. React Integration

The system integrates with React through familiar hooks:

```javascript
function useRemoteContext(channel, initialValue, replayLast = true) {
  const bus = useRemoteContextBus();
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    const unsubscribe = bus.subscribe(channel, setValue, replayLast);
    return unsubscribe; // Automatic cleanup
  }, [bus, channel, replayLast]);

  const publish = useCallback(
    (newValue) => {
      bus.publish(channel, newValue);
      setValue(newValue);
    },
    [bus, channel]
  );

  return [value, publish];
}
```

## Message Flow

### Publishing Flow

```mermaid
sequenceDiagram
    participant Widget
    participant Hook
    participant Bus
    participant Subscribers
    
    Widget->>Hook: setPlan(newPlan)
    Hook->>Bus: publish('pricing:selection', newPlan)
    Bus->>Bus: Store in history
    Bus->>Subscribers: Notify all subscribers
    Subscribers-->>Widget: Update UI
```

### Subscription Flow

```mermaid
sequenceDiagram
    participant Widget
    participant Hook
    participant Bus
    participant History
    
    Widget->>Hook: useRemoteContextSubscribe('pricing:selection')
    Hook->>Bus: subscribe(channel, callback, replayLast=true)
    Bus->>History: Get last message
    History-->>Bus: Return message
    Bus->>Hook: callback(lastMessage)
    Hook-->>Widget: Return current value
```

## Channel Naming Convention

We use a hierarchical naming scheme:

```
<domain>:<action>

Examples:
- user:profile       (user domain, profile data)
- app:theme          (app domain, theme settings)
- pricing:selection  (pricing domain, plan selection)
- cart:items         (cart domain, item list)
```

**Benefits:**
- Clear ownership
- Easy to filter/debug
- Prevents naming collisions

## Type Safety

TypeScript definitions ensure type safety across bundle boundaries:

```typescript
// types.d.ts
export interface PricingSelection {
  plan: 'free' | 'pro' | 'enterprise';
  billingCycle?: 'monthly' | 'yearly';
  features?: string[];
}

// Usage
const [plan, setPlan] = useRemoteContext<PricingSelection>(
  'pricing:selection',
  null
);
```

## Performance Optimizations

### 1. Message History Limits

```javascript
const maxHistorySize = 10; // Configurable

if (history.length > maxHistorySize) {
  history.shift(); // Remove oldest
}
```

**Why limit?**
- Prevents memory growth
- Most use cases only need latest state
- Configurable per channel if needed

### 2. Subscriber Deduplication

```javascript
this.subscribers.set(channel, new Set());
```

Using `Set` ensures:
- No duplicate subscriptions
- O(1) add/remove operations
- Automatic deduplication

### 3. Async Message Delivery

```javascript
setTimeout(() => callback(lastMessage.payload), 0);
```

**Benefits:**
- Prevents blocking the main thread
- Allows React to batch updates
- Avoids infinite loops

## Bundle Loading Lifecycle

### Scenario 1: Container Loads First (Normal)

```
1. Container loads
2. RemoteContextBus initializes
3. Container publishes initial state
4. Pricing bundle loads
5. Pricing subscribes, receives replayed state ✅
```

### Scenario 2: Micro-Frontend Loads First (Edge Case)

```
1. Pricing bundle loads independently
2. RemoteContextBus initializes
3. Pricing subscribes (no replay yet)
4. Container loads
5. Container publishes state
6. Pricing receives new state ✅
```

Both scenarios work correctly!

## Error Handling

### Subscriber Errors

```javascript
channelSubscribers.forEach(callback => {
  try {
    callback(payload);
  } catch (error) {
    console.error(`Error in subscriber for ${channel}:`, error);
    // Continue notifying other subscribers
  }
});
```

**Philosophy:**
- One broken subscriber shouldn't break others
- Log errors for debugging
- Fail gracefully

### Missing Context Provider

```javascript
export function useRemoteContextBus() {
  const bus = useContext(RemoteContext);
  
  if (!bus) {
    // Fallback to global bus
    return remoteContextBus;
  }
  
  return bus;
}
```

**Benefits:**
- Micro-frontends work independently
- No hard dependency on provider
- Gradual adoption possible

## Debugging Tools

### 1. Debug Mode

```javascript
bus.setDebugMode(true);

// Console output:
// [RemoteContextBus] Subscribed to channel: pricing:selection
// [RemoteContextBus] Publishing to pricing:selection: {...}
```

### 2. Context Visualizer

The visualizer component provides:
- Real-time message monitoring
- Channel subscriber counts
- Payload inspection
- Color-coded channels

### 3. Browser DevTools

```javascript
// Access bus from console
window.__REMOTE_CONTEXT_BUS__.getChannels()
// ['user:profile', 'app:theme', 'pricing:selection']

window.__REMOTE_CONTEXT_BUS__.getHistory('pricing:selection')
// [{payload: {...}, timestamp: 1234567890}]
```

## Comparison with Alternatives

### vs Redux

| Feature | Remote Context | Redux |
|---------|---------------|-------|
| Bundle size | ~5KB | ~40KB+ |
| Boilerplate | Minimal | High |
| Cross-bundle | Native | Requires setup |
| Learning curve | Low | Medium-High |
| DevTools | Built-in | Separate extension |

### vs Event Bus

| Feature | Remote Context | Event Bus |
|---------|---------------|-----------|
| React integration | Native hooks | Manual |
| Type safety | TypeScript | Limited |
| Cleanup | Automatic | Manual |
| State replay | Built-in | Manual |
| Debugging | Visualizer | Console logs |

### vs Module Federation Shared State

| Feature | Remote Context | Shared State |
|---------|---------------|--------------|
| Reactivity | Automatic | Manual polling |
| API | React hooks | Direct import |
| Decoupling | High | Medium |
| Race conditions | Handled | Manual |

## Migration Strategies

### 1. Gradual Adoption

Start with one context channel:

```javascript
// Week 1: Add remote context for theme
const [theme, setTheme] = useRemoteContext('app:theme', defaultTheme);

// Week 2: Migrate user context
const [user, setUser] = useRemoteContext('user:profile', null);

// Week 3: Replace Redux for pricing
const [plan, setPlan] = useRemoteContext('pricing:selection', null);
```

### 2. Coexistence

Remote contexts can coexist with existing solutions:

```javascript
// Keep Redux for complex state
const cartItems = useSelector(state => state.cart.items);

// Use remote context for cross-bundle communication
const theme = useRemoteContextSubscribe('app:theme');
```

### 3. Feature Flags

Control rollout with feature flags:

```javascript
const useContextSystem = featureFlags.remoteContext ? 
  useRemoteContext : 
  useLegacyContext;
```

## Best Practices

### 1. Channel Naming

✅ **Good:**
```javascript
'user:profile'
'app:theme'
'pricing:selection'
```

❌ **Bad:**
```javascript
'userProfile'  // No namespace
'data'         // Too generic
'pricing_selection'  // Inconsistent separator
```

### 2. Payload Structure

✅ **Good:**
```javascript
{
  plan: 'pro',
  timestamp: '2024-01-01T00:00:00Z',
  selectedBy: 'user@example.com'
}
```

❌ **Bad:**
```javascript
'pro'  // Not an object
{data: 'pro'}  // Unnecessary nesting
```

### 3. Subscription Cleanup

✅ **Good:**
```javascript
useEffect(() => {
  const unsubscribe = bus.subscribe(channel, callback);
  return unsubscribe;  // Cleanup
}, [bus, channel]);
```

❌ **Bad:**
```javascript
useEffect(() => {
  bus.subscribe(channel, callback);
  // No cleanup - memory leak!
}, []);
```

## Future Enhancements

### Potential Improvements

1. **Persistence**: Save state to localStorage
2. **Time Travel**: Debug with state history
3. **Middleware**: Transform messages before delivery
4. **Namespaces**: Isolate contexts by team/domain
5. **Metrics**: Track message frequency and payload size

---

This architecture provides a solid foundation for scaling React applications across multiple teams and deployment boundaries while maintaining developer experience and type safety.
