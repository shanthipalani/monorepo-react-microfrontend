import * as React from 'react';
import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Badge from '@mui/material/Badge';
import Tooltip from '@mui/material/Tooltip';
import BugReportIcon from '@mui/icons-material/BugReport';
import { useRemoteContextBus } from 'remoteContext/RemoteContextProvider';

const CHANNEL_COLORS = {
    'user:profile': '#1976d2',
    'app:theme': '#9c27b0',
    'pricing:selection': '#2e7d32',
    'testimonials:filter': '#ed6c02',
};

export default function ContextVisualizer() {
    const bus = useRemoteContextBus();
    const [messages, setMessages] = useState([]);
    const [channels, setChannels] = useState([]);

    useEffect(() => {
        // Subscribe to all channels to capture messages
        const subscriptions = [];
        const channelSet = new Set();

        // Monitor for new channels
        const interval = setInterval(() => {
            const currentChannels = bus.getChannels();
            currentChannels.forEach(channel => {
                if (!channelSet.has(channel)) {
                    channelSet.add(channel);

                    // Subscribe to new channel BEFORE updating state to ensure render sees correct subscriber count
                    const unsubscribe = bus.subscribe(
                        channel,
                        (payload, metadata) => {
                            const message = {
                                id: metadata?.id || (Date.now() + Math.random()),
                                channel,
                                payload,
                                source: metadata?.source || 'unknown',
                                timestamp: metadata?.timestamp ? new Date(metadata.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString(),
                            };
                            setMessages(prev => [message, ...prev].slice(0, 20));
                        },
                        true
                    );
                    subscriptions.push(unsubscribe);

                    // Now update channels state to trigger re-render
                    setChannels(Array.from(channelSet));
                }
            });
        }, 500);

        return () => {
            clearInterval(interval);
            subscriptions.forEach(unsub => unsub());
        };
    }, [bus]);

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <BugReportIcon sx={{ mr: 1, fontSize: 28 }} color="primary" />
                <Typography variant="h5" component="h2">
                    Context Flow Visualizer
                </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Real-time cross-bundle message flow
            </Typography>

            <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {channels.map(channel => {
                    const subscriberDetails = bus.getDetailedSubscribers(channel);
                    const tooltipContent = subscriberDetails.length > 0
                        ? subscriberDetails.map(s => `${s.source} (${s.id.split('-').pop()})`).join(', ')
                        : 'No active subscribers';

                    return (
                        <Badge
                            key={channel}
                            badgeContent={subscriberDetails.length}
                            color="primary"
                        >
                            <Tooltip title={tooltipContent} arrow>
                                <Chip
                                    label={channel}
                                    size="small"
                                    sx={{
                                        bgcolor: CHANNEL_COLORS[channel] || '#757575',
                                        color: 'white',
                                    }}
                                />
                            </Tooltip>
                        </Badge>
                    );
                })}
            </Box>

            <Box
                sx={{
                    maxHeight: 300,
                    overflow: 'auto',
                    bgcolor: 'background.paper',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                }}
            >
                {messages.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                        No messages yet. Interact with the widgets above to see messages flow.
                    </Typography>
                ) : (
                    <List dense>
                        {messages.map(msg => (
                            <ListItem
                                key={msg.id}
                                sx={{
                                    borderLeft: 4,
                                    borderColor: CHANNEL_COLORS[msg.channel] || '#757575',
                                    mb: 0.5,
                                }}
                            >
                                <ListItemText
                                    primary={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Chip
                                                label={msg.channel}
                                                size="small"
                                                sx={{
                                                    bgcolor: CHANNEL_COLORS[msg.channel] || '#757575',
                                                    color: 'white',
                                                    fontSize: '0.7rem',
                                                }}
                                            />
                                            <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                [{msg.source}]
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {msg.timestamp}
                                            </Typography>
                                        </Box>
                                    }
                                    secondary={
                                        <Typography
                                            variant="body2"
                                            component="pre"
                                            sx={{
                                                fontFamily: 'monospace',
                                                fontSize: '0.75rem',
                                                mt: 0.5,
                                                whiteSpace: 'pre-wrap',
                                                wordBreak: 'break-word',
                                            }}
                                        >
                                            {JSON.stringify(msg.payload, null, 2)}
                                        </Typography>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                )}
            </Box>
        </Box>
    );
}
