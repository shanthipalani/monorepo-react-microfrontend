import * as React from 'react';
import { useState, useEffect } from 'react';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Rating from '@mui/material/Rating';
import Chip from '@mui/material/Chip';
import { useTheme } from '@mui/system';
import { useRemoteContextSubscribe } from 'remoteContext/useRemoteContext';

const ALL_TESTIMONIALS = [
    {
        id: 1,
        name: 'Sarah Johnson',
        role: 'CTO',
        company: 'TechCorp',
        plan: 'enterprise',
        rating: 5,
        text: 'The Enterprise plan has transformed how our team collaborates. The dedicated account manager is invaluable.',
        avatar: 'SJ',
    },
    {
        id: 2,
        name: 'Mike Chen',
        role: 'Developer',
        company: 'StartupXYZ',
        plan: 'pro',
        rating: 5,
        text: 'Pro plan gives us everything we need. Advanced analytics helped us optimize our workflow significantly.',
        avatar: 'MC',
    },
    {
        id: 3,
        name: 'Emily Rodriguez',
        role: 'Freelancer',
        company: 'Independent',
        plan: 'free',
        rating: 4,
        text: 'Started with the free plan and it\'s perfect for my small projects. Great way to get started!',
        avatar: 'ER',
    },
    {
        id: 4,
        name: 'David Park',
        role: 'Product Manager',
        company: 'InnovateLabs',
        plan: 'pro',
        rating: 5,
        text: 'The Pro plan strikes the perfect balance between features and cost. Highly recommended!',
        avatar: 'DP',
    },
    {
        id: 5,
        name: 'Lisa Wang',
        role: 'CEO',
        company: 'GlobalTech',
        plan: 'enterprise',
        rating: 5,
        text: 'Custom integrations and 24/7 support make the Enterprise plan worth every penny.',
        avatar: 'LW',
    },
    {
        id: 6,
        name: 'Tom Anderson',
        role: 'Designer',
        company: 'Creative Studio',
        plan: 'free',
        rating: 4,
        text: 'Free plan is surprisingly feature-rich. Perfect for testing before upgrading.',
        avatar: 'TA',
    },
];

const whiteLogos = [
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/6560628e8573c43893fe0ace_Sydney-white.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/655f4d520d0517ae8e8ddf13_Bern-white.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/655f46794c159024c1af6d44_Montreal-white.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/61f12e891fa22f89efd7477a_TerraLight.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/6560a09d1f6337b1dfed14ab_colorado-white.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/655f5caa77bf7d69fb78792e_Ankara-white.svg',
];

const darkLogos = [
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/6560628889c3bdf1129952dc_Sydney-black.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/655f4d4d8b829a89976a419c_Bern-black.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/655f467502f091ccb929529d_Montreal-black.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/61f12e911fa22f2203d7514c_TerraDark.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/6560a0990f3717787fd49245_colorado-black.svg',
    'https://assets-global.website-files.com/61ed56ae9da9fd7e0ef0a967/655f5ca4e548b0deb1041c33_Ankara-black.svg',
];

const logoStyle = {
    width: '64px',
    opacity: 0.3,
};

export function Testimonials() {
    const theme = useTheme();
    const logos = theme.palette.mode === 'light' ? darkLogos : whiteLogos;
    const pricingSelection = useRemoteContextSubscribe('pricing:selection', null);
    const [filteredTestimonials, setFilteredTestimonials] = useState(ALL_TESTIMONIALS);

    useEffect(() => {
        if (pricingSelection?.plan) {
            const filtered = ALL_TESTIMONIALS.filter(
                testimonial => testimonial.plan === pricingSelection.plan
            );
            setFilteredTestimonials(filtered.length > 0 ? filtered : ALL_TESTIMONIALS);
        } else {
            setFilteredTestimonials(ALL_TESTIMONIALS);
        }
    }, [pricingSelection]);

    return (
        <Container
            id="testimonials"
            sx={{
                pt: { xs: 4, sm: 12 },
                pb: { xs: 8, sm: 16 },
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: { xs: 3, sm: 6 },
            }}
        >
            <Box
                sx={{
                    width: { sm: '100%', md: '60%' },
                    textAlign: { sm: 'left', md: 'center' },
                }}
            >
                <Typography component="h2" variant="h4" color="text.primary">
                    Testimonials
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    See what our customers love about our products. Discover how we excel in
                    efficiency, durability, and satisfaction. Join us for quality, innovation,
                    and reliable support.
                </Typography>
                {pricingSelection && (
                    <Box sx={{ mb: 2, p: 1, bgcolor: 'action.hover', borderRadius: 1, display: 'inline-block' }}>
                        <Typography variant="caption" color="text.secondary">
                            Showing testimonials for: <strong>{pricingSelection.name}</strong> plan
                        </Typography>
                    </Box>
                )}
            </Box>
            <Grid container spacing={2}>
                {filteredTestimonials.map((testimonial, index) => (
                    <Grid item xs={12} sm={6} md={4} key={testimonial.id} sx={{ display: 'flex' }}>
                        <Card
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                flexGrow: 1,
                                p: 1,
                                transition: 'all 0.3s',
                                '&:hover': {
                                    boxShadow: theme.shadows[10],
                                    transform: 'translateY(-4px)',
                                },
                            }}
                        >
                            <CardContent>
                                <Rating value={testimonial.rating} readOnly size="small" sx={{ mb: 1.5 }} />
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', mb: 2 }}>
                                    "{testimonial.text}"
                                </Typography>
                            </CardContent>
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    pr: 2,
                                }}
                            >
                                <CardHeader
                                    avatar={<Avatar sx={{ bgcolor: 'secondary.main' }}>{testimonial.avatar}</Avatar>}
                                    title={testimonial.name}
                                    subheader={`${testimonial.role} at ${testimonial.company}`}
                                    sx={{ p: 1 }}
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                                    <Chip
                                        label={testimonial.plan}
                                        size="small"
                                        variant="outlined"
                                        color={testimonial.plan === 'enterprise' ? 'success' : testimonial.plan === 'pro' ? 'primary' : 'default'}
                                    />
                                    <img
                                        src={logos[index % logos.length]}
                                        alt={`Logo ${index + 1}`}
                                        style={logoStyle}
                                    />
                                </Box>
                            </Box>
                        </Card>
                    </Grid>
                ))}
            </Grid>
            {filteredTestimonials.length === 0 && (
                <Typography variant="h6" color="text.secondary" sx={{ mt: 4 }}>
                    No testimonials for this plan yet.
                </Typography>
            )}
        </Container>
    );
}