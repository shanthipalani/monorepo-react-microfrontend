# Remote Context Micro-Frontend Demo

> **Rethinking React Architecture - From Hooks to Remote Contexts**

This monorepo demonstrates how remote contexts and cross-bundle messaging can simplify state management in large-scale React applications using Module Federation.

## 🎯 What This Demo Shows

- **Remote Contexts**: Share state across independently deployed micro-frontends
- **Cross-Bundle Messaging**: Lightweight pub/sub communication without prop drilling
- **Type Safety**: TypeScript definitions for cross-bundle type checking
- **Race Condition Handling**: Message replay for late-loading bundles
- **Real-time Debugging**: Context flow visualizer for development

## 🏗️ Architecture

```mermaid
graph TB
    Container[Container App<br/>Port 8080]
    Pricing[Pricing MFE<br/>Port 8081]
    Testimonials[Testimonials MFE<br/>Port 8082]
    RemoteContext[Remote Context Library<br/>Port 8083]
    
    Container -->|imports| Pricing
    Container -->|imports| Testimonials
    Container -->|imports| RemoteContext
    Pricing -->|imports| RemoteContext
    Testimonials -->|imports| RemoteContext
    
    RemoteContext -.->|pub/sub| EventBus[Global Event Bus]
    
    style RemoteContext fill:#1976d2,color:#fff
    style EventBus fill:#2e7d32,color:#fff
```

## 📦 Project Structure

```
monorepo-react-microfrontend/
├── remote-context/          # Shared remote context library
│   ├── src/
│   │   ├── RemoteContextBus.js       # Core pub/sub event bus
│   │   ├── RemoteContextProvider.jsx # React context provider
│   │   ├── useRemoteContext.js       # Custom hooks
│   │   └── types.d.ts                # TypeScript definitions
│   └── webpack.config.js
│
├── container/               # Main container application
│   ├── src/
│   │   ├── Dashboard.jsx             # Distributed dashboard
│   │   └── components/
│   │       ├── UserProfileWidget.jsx
│   │       ├── ThemeWidget.jsx
│   │       └── ContextVisualizer.jsx
│   └── webpack.config.js
│
├── pricing/                 # Pricing micro-frontend
│   ├── src/
│   │   └── components/
│   │       └── PricingWidget.jsx     # Publishes pricing selection
│   └── webpack.config.js
│
└── testimonials/            # Testimonials micro-frontend
    ├── src/
    │   └── components/
    │       └── TestimonialsWidget.jsx # Subscribes to pricing
    └── webpack.config.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js 14+ and npm

### Installation

```bash
# Install dependencies for all micro-frontends
cd remote-context && npm install
cd ../container && npm install
cd ../pricing && npm install
cd ../testimonials && npm install
```

### Running the Demo

Open **4 terminal windows** and run each micro-frontend:

```bash
# Terminal 1: Remote Context Library
cd remote-context
npm start
# Runs on http://localhost:8083

# Terminal 2: Pricing Micro-Frontend
cd pricing
npm start
# Runs on http://localhost:8081

# Terminal 3: Testimonials Micro-Frontend
cd testimonials
npm start
# Runs on http://localhost:8082

# Terminal 4: Container Application
cd container
npm start
# Runs on http://localhost:8080
```

Open your browser to **http://localhost:8080** to see the distributed dashboard.

## 🎮 Demo Features

### 1. User Profile Context

- **Publisher**: `UserProfileWidget` in container
- **Channel**: `user:profile`
- **Subscribers**: `PricingWidget`
- **Demo**: Change user name/role and see personalized pricing

### 2. Theme Context

- **Publisher**: `ThemeWidget` in container
- **Channel**: `app:theme`
- **Subscribers**: All widgets
- **Demo**: Toggle light/dark mode and watch all widgets update

### 3. Pricing Selection Context

- **Publisher**: `PricingWidget` in pricing MFE
- **Channel**: `pricing:selection`
- **Subscribers**: `TestimonialsWidget`
- **Demo**: Select a pricing plan and see relevant testimonials

### 4. Context Flow Visualizer

- **Real-time debugging panel**
- Shows all messages flowing through the event bus
- Color-coded by channel
- Displays subscriber counts

## 💡 Key Concepts

### Remote Context vs Traditional Context

**Traditional React Context:**
```jsx
// Limited to single bundle
<UserContext.Provider value={user}>
  <App />
</UserContext.Provider>
```

**Remote Context:**
```jsx
// Works across bundles
const [user, setUser] = useRemoteContext('user:profile', defaultUser);
```

### Publishing Context

```jsx
import { useRemoteContext } from 'remoteContext/useRemoteContext';

function PricingWidget() {
  const [selectedPlan, setSelectedPlan] = useRemoteContext('pricing:selection', null);
  
  const handleSelect = (plan) => {
    setSelectedPlan(plan); // Publishes to all subscribers
  };
}
```

### Subscribing to Context

```jsx
import { useRemoteContextSubscribe } from 'remoteContext/useRemoteContext';

function TestimonialsWidget() {
  const selectedPlan = useRemoteContextSubscribe('pricing:selection', null);
  
  // Automatically updates when pricing changes
  useEffect(() => {
    filterTestimonials(selectedPlan);
  }, [selectedPlan]);
}
```

## 🔧 Migration Guide

### From Redux

**Before:**
```jsx
// Action creator
dispatch(selectPlan(plan));

// Reducer in different bundle
case SELECT_PLAN:
  return { ...state, selectedPlan: action.payload };

// Selector in another bundle
const plan = useSelector(state => state.pricing.selectedPlan);
```

**After:**
```jsx
// Publisher
const [plan, setPlan] = useRemoteContext('pricing:selection', null);
setPlan(newPlan);

// Subscriber (anywhere)
const plan = useRemoteContextSubscribe('pricing:selection', null);
```

### From Event Bus

**Before:**
```jsx
// Publisher
eventBus.emit('pricing:changed', plan);

// Subscriber
eventBus.on('pricing:changed', handlePricingChange);
// Manual cleanup required
```

**After:**
```jsx
// Publisher
const [plan, setPlan] = useRemoteContext('pricing:selection', null);

// Subscriber (auto cleanup)
const plan = useRemoteContextSubscribe('pricing:selection', null);
```

## 🐛 Debugging

### Enable Debug Mode

```jsx
<RemoteContextProvider debug={true}>
  <App />
</RemoteContextProvider>
```

### Console Output

```
[RemoteContextBus] Subscribed to channel: pricing:selection
[RemoteContextBus] Publishing to pricing:selection: {plan: 'pro', ...}
[RemoteContextBus] Replaying last message on pricing:selection: {...}
```

### Context Visualizer

The built-in visualizer shows:
- Active channels with subscriber counts
- Real-time message flow
- Payload inspection
- Timestamps

## 📊 Performance Considerations

### Bundle Size

- Remote context library: ~5KB gzipped
- Shared as singleton across all micro-frontends
- No additional dependencies

### Message Replay

- Keeps last 10 messages per channel
- Prevents race conditions for late-loading bundles
- Configurable history size

### Memory Management

- Automatic cleanup on component unmount
- Weak references for subscribers
- No memory leaks

## 🎤 Presentation Tips

### Live Coding Demo

1. **Show the problem**: Traditional prop drilling across bundles
2. **Introduce remote contexts**: Simple API, familiar React patterns
3. **Live code a new widget**: Subscribe to existing context
4. **Show debugging**: Context visualizer in action
5. **Discuss migration**: Gradual adoption strategies

### Key Talking Points

- ✅ Familiar React API (hooks-based)
- ✅ Type-safe across bundles
- ✅ Handles race conditions automatically
- ✅ Built-in debugging tools
- ✅ Minimal bundle size
- ✅ No breaking changes required

## 📚 Additional Resources

- [Module Federation Documentation](https://webpack.js.org/concepts/module-federation/)
- [React Context API](https://react.dev/reference/react/useContext)
- [Micro-Frontend Architecture](https://micro-frontends.org/)

## 🤝 Contributing

This is a demo project for the talk "Rethinking React Architecture - From Hooks to Remote Contexts". Feel free to use and modify for your own presentations!

## 📄 License

MIT

---

**Author**: Shanthi Palani  
**Email**: shanthipalani93@gmail.com  
**Talk**: Rethinking React Architecture - From Hooks to Remote Contexts
