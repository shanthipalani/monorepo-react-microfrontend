import * as React from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useRemoteContext, useRemoteContextSubscribe } from 'remoteContext/useRemoteContext';

// Import widgets
import UserProfileWidget from './components/UserProfileWidget';
import ContextVisualizer from './components/ContextVisualizer';
import AppAppBar from './components/AppAppBar';
import Features from './components/Features';
import Highlights from './components/Highlights';
import FAQ from './components/FAQ';
import Footer from './components/Footer';

// Import remote micro-frontend widgets
const Pricing = React.lazy(() => import('pricing/Pricing').then(m => ({ default: m.Pricing })));
const Testimonials = React.lazy(() => import('testimonials/Testimonials').then(m => ({ default: m.Testimonials })));

export function Dashboard() {
    const [themeContext, setThemeContext] = useRemoteContext('app:theme', { mode: 'light' });

    const toggleColorMode = () => {
        const nextMode = themeContext.mode === 'light' ? 'dark' : 'light';
        setThemeContext({ mode: nextMode });
    };

    const theme = createTheme({
        palette: {
            mode: themeContext?.mode || 'light',
        },
    });

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <AppAppBar mode={themeContext.mode} toggleColorMode={toggleColorMode} />
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        pt: { xs: 12, sm: 16 },
                        pb: { xs: 8, sm: 12 },
                        bgcolor: 'background.default',
                    }}
                >
                    <Container maxWidth="lg">
                        <Grid container spacing={3}>
                            {/* User Profile */}
                            <Grid item xs={12}>
                                <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                                    <UserProfileWidget />
                                </Paper>
                            </Grid>

                            {/* Features Section */}
                            <Grid item xs={12}>
                                <Features />
                            </Grid>

                            {/* Highlights Section */}
                            <Grid item xs={12}>
                                <Highlights />
                            </Grid>

                            {/* Pricing (from pricing micro-frontend) */}
                            <Grid item xs={12}>
                                <Paper elevation={3} sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                                    <React.Suspense fallback={<Typography>Loading Pricing...</Typography>}>
                                        <Pricing />
                                    </React.Suspense>
                                </Paper>
                            </Grid>

                            {/* Testimonials (from testimonials micro-frontend) */}
                            <Grid item xs={12}>
                                <Paper elevation={3} sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                                    <React.Suspense fallback={<Typography>Loading Testimonials...</Typography>}>
                                        <Testimonials />
                                    </React.Suspense>
                                </Paper>
                            </Grid>

                            {/* FAQ Section */}
                            <Grid item xs={12}>
                                <FAQ />
                            </Grid>

                            {/* Context Flow Visualizer */}
                            <Grid item xs={12}>
                                <Paper elevation={3} sx={{ p: 3 }}>
                                    <ContextVisualizer />
                                </Paper>
                            </Grid>
                        </Grid>
                    </Container>
                </Box>
                <Footer />
            </Box>
        </ThemeProvider>
    );
}

export default Dashboard;
