import React, { useEffect, useState } from 'react';
import {
    Box, Typography, Table, TableHead, TableBody,
    TableRow, TableCell, TableContainer, Paper,
    CircularProgress, Alert, Chip,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import api from '../api/axios';

export default function Reports() {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOverdue = async () => {
            try {
                const { data } = await api.get('/loans/overdue');
                setLoans(data);
            } catch {
                setError('Failed to load overdue loans.');
            } finally {
                setLoading(false);
            }
        };
        fetchOverdue();
    }, []);

    const daysOverdue = (dueDate) => {
        const diff = new Date() - new Date(dueDate);
        return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    };

    return (
        <Box>
            <Box display="flex" alignItems="center" gap={1.5} mb={0.5}>
                <WarningAmberIcon color="error" fontSize="large" />
                <Typography variant="h4" fontWeight={700} color="error">Overdue Loans Report</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" mb={3}>
                Books that are past their due date and have not been returned.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
            ) : loans.length === 0 ? (
                <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="h6" color="success.main" fontWeight={600}>
                        🎉 No overdue loans!
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={1}>
                        All loans are up to date.
                    </Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#ffebee' }}>
                                <TableCell><strong>Book Title</strong></TableCell>
                                <TableCell><strong>Member Name</strong></TableCell>
                                <TableCell><strong>Loan Date</strong></TableCell>
                                <TableCell><strong>Due Date</strong></TableCell>
                                <TableCell><strong>Days Overdue</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loans.map((loan) => {
                                const days = daysOverdue(loan.dueDate);
                                return (
                                    <TableRow key={loan.id} sx={{ bgcolor: '#fff5f5' }}>
                                        <TableCell>{loan.bookTitle}</TableCell>
                                        <TableCell>{loan.memberName}</TableCell>
                                        <TableCell>{new Date(loan.loanDate).toLocaleDateString()}</TableCell>
                                        <TableCell sx={{ color: '#b71c1c', fontWeight: 600 }}>
                                            {new Date(loan.dueDate).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={`${days} day${days !== 1 ? 's' : ''}`}
                                                color="error"
                                                size="small"
                                                variant="filled"
                                            />
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
