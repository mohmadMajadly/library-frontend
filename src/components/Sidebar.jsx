import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Typography, Box, Divider,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BookIcon from '@mui/icons-material/Book';
import PeopleIcon from '@mui/icons-material/People';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import AssessmentIcon from '@mui/icons-material/Assessment';

const DRAWER_WIDTH = 240;

const navItems = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { label: 'Books', icon: <BookIcon />, path: '/books' },
    { label: 'Members', icon: <PeopleIcon />, path: '/members' },
    { label: 'Loans', icon: <LibraryBooksIcon />, path: '/loans' },
    { label: 'Reports', icon: <AssessmentIcon />, path: '/reports' },
];

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: DRAWER_WIDTH,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: DRAWER_WIDTH,
                    boxSizing: 'border-box',
                    background: 'linear-gradient(180deg, #1a237e 0%, #283593 100%)',
                    color: '#fff',
                    borderRight: 'none',
                },
            }}
        >
            <Box sx={{ p: 3, pb: 2 }}>
                <Typography variant="h6" fontWeight={700} color="#fff" letterSpacing={0.5}>
                    📚 LibraryApp
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                    Management System
                </Typography>
            </Box>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)', mx: 2, mb: 1 }} />
            <List sx={{ px: 1 }}>
                {navItems.map((item) => (
                    <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                            onClick={() => navigate(item.path)}
                            selected={isActive(item.path)}
                            sx={{
                                borderRadius: 2,
                                color: isActive(item.path) ? '#fff' : 'rgba(255,255,255,0.7)',
                                backgroundColor: isActive(item.path) ? 'rgba(255,255,255,0.2) !important' : 'transparent',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.12)',
                                    color: '#fff',
                                },
                                transition: 'all 0.2s ease',
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    color: isActive(item.path) ? '#fff' : 'rgba(255,255,255,0.7)',
                                    minWidth: 40,
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText
                                primary={item.label}
                                primaryTypographyProps={{ fontWeight: isActive(item.path) ? 600 : 400 }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Drawer>
    );
}
