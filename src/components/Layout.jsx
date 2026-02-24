import React from 'react';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';

const DRAWER_WIDTH = 240;

export default function Layout({ children }) {
    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f4f6fb' }}>
            <Sidebar />
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    ml: `${DRAWER_WIDTH}px`,
                    p: 3,
                    minHeight: '100vh',
                    bgcolor: '#f4f6fb',
                }}
            >
                {children}
            </Box>
        </Box>
    );
}
