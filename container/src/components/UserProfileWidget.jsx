import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import PersonIcon from '@mui/icons-material/Person';
import { useRemoteContext } from 'remoteContext/useRemoteContext';

export default function UserProfileWidget() {
    const [userProfile, setUserProfile] = useRemoteContext('user:profile', {
        name: 'Shanthi Palani',
        email: 'shanthi.palani@example.com',
        role: 'developer',
    }, 'container');

    const handleChange = (field) => (event) => {
        setUserProfile({
            ...userProfile,
            [field]: event.target.value,
        });
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <PersonIcon sx={{ mr: 1, fontSize: 28 }} color="primary" />
                <Typography variant="h5" component="h2">
                    User Profile
                </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Updates published to <Chip label="user:profile" size="small" color="primary" variant="outlined" />
            </Typography>

            <TextField
                fullWidth
                label="Name"
                value={userProfile.name}
                onChange={handleChange('name')}
                margin="normal"
                variant="outlined"
            />

            <TextField
                fullWidth
                label="Email"
                value={userProfile.email}
                onChange={handleChange('email')}
                margin="normal"
                variant="outlined"
                type="email"
            />

            <TextField
                fullWidth
                select
                label="Role"
                value={userProfile.role}
                onChange={handleChange('role')}
                margin="normal"
                variant="outlined"
            >
                <MenuItem value="developer">Developer</MenuItem>
                <MenuItem value="designer">Designer</MenuItem>
                <MenuItem value="manager">Manager</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
            </TextField>
        </Box>
    );
}
