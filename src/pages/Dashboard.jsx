import React, { useEffect, useState } from 'react';
import {
    Grid, Card, CardContent, Typography, Box, CircularProgress, Alert,
} from '@mui/material';
import BookIcon from '@mui/icons-material/Book';
import PeopleIcon from '@mui/icons-material/People';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import api from '../api/axios';

const statCards = [
    {
        key: 'totalBooks',
        label: 'Total Books',
        icon: <BookIcon fontSize="large" />,
        color: '#1a237e',
        bg: '#e8eaf6',
    },
    {
        key: 'totalMembers',
        label: 'Total Members',
        icon: <PeopleIcon fontSize="large" />,
        color: '#1b5e20',
        bg: '#e8f5e9',
    },
    {
        key: 'activeLoans',
        label: 'Active Loans',
        icon: <LibraryBooksIcon fontSize="large" />,
        color: '#e65100',
        bg: '#fff3e0',
    },
    {
        key: 'overdueLoans',
        label: 'Overdue Loans',
        icon: <WarningAmberIcon fontSize="large" />,
        color: '#b71c1c',
        bg: '#ffebee',
    },
];

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/dashboard');
                setStats(data);
            } catch {
                setError('Failed to load dashboard statistics.');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <Box>
            <Typography variant="h4" fontWeight={700} mb={0.5} color="primary">
                Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={4}>
                Welcome back! Here's an overview of your library.
            </Typography>

            {loading && (
                <Box display="flex" justifyContent="center" mt={6}>
                    <CircularProgress />
                </Box>
            )}

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {stats && (
                <Grid container spacing={3}>
                    {statCards.map((card) => (
                        <Grid item xs={12} sm={6} md={3} key={card.key}>
                            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                        <Box>
                                            <Typography variant="body2" color="text.secondary" fontWeight={500} mb={1}>
                                                {card.label}
                                            </Typography>
                                            <Typography variant="h3" fontWeight={700} color={card.color}>
                                                {stats[card.key]}
                                            </Typography>
                                        </Box>
                                        <Box
                                            sx={{
                                                bgcolor: card.bg,
                                                color: card.color,
                                                borderRadius: 2,
                                                p: 1.5,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            {card.icon}
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
}
