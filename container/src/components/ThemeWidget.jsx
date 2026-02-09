import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Chip from '@mui/material/Chip';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import PaletteIcon from '@mui/icons-material/Palette';
import { useRemoteContext } from 'remoteContext/useRemoteContext';

export default function ThemeWidget() {
    const [themeContext, setThemeContext] = useRemoteContext('app:theme', {
        mode: 'light',
    });

    const handleThemeChange = (event, newMode) => {
        if (newMode !== null) {
            setThemeContext({
                ...themeContext,
                mode: newMode,
            });
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <PaletteIcon sx={{ mr: 1, fontSize: 28 }} color="primary" />
                <Typography variant="h5" component="h2">
                    Theme Control
                </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Updates published to <Chip label="app:theme" size="small" color="primary" variant="outlined" />
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <ToggleButtonGroup
                    value={themeContext.mode}
                    exclusive
                    onChange={handleThemeChange}
                    aria-label="theme mode"
                    size="large"
                >
                    <ToggleButton value="light" aria-label="light mode">
                        <LightModeIcon sx={{ mr: 1 }} />
                        Light
                    </ToggleButton>
                    <ToggleButton value="dark" aria-label="dark mode">
                        <DarkModeIcon sx={{ mr: 1 }} />
                        Dark
                    </ToggleButton>
                </ToggleButtonGroup>
            </Box>

            <Typography variant="body2" align="center" sx={{ mt: 3 }} color="text.secondary">
                Current mode: <strong>{themeContext.mode}</strong>
            </Typography>

            <Typography variant="caption" display="block" align="center" sx={{ mt: 2 }} color="text.secondary">
                All widgets across all micro-frontends will update
            </Typography>
        </Box>
    );
}
