import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Table, TableHead, TableBody,
    TableRow, TableCell, TableContainer, Paper, IconButton,
    Chip, CircularProgress, Alert, Snackbar,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '../api/axios';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Loans() {
    const navigate = useNavigate();
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchLoans = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/loans');
            setLoans(data);
        } catch {
            setError('Failed to load loans.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLoans(); }, []);

    const isOverdue = (loan) => !loan.isReturned && new Date(loan.dueDate) < new Date();

    const handleReturn = async (id) => {
        try {
            await api.put(`/loans/${id}/return`);
            setSnackbar({ open: true, message: 'Loan marked as returned.', severity: 'success' });
            fetchLoans();
        } catch {
            setSnackbar({ open: true, message: 'Failed to mark loan as returned.', severity: 'error' });
        }
    };

    const handleDeleteClick = (id) => { setDeleteId(id); setConfirmOpen(true); };

    const handleDeleteConfirm = async () => {
        try {
            await api.delete(`/loans/${deleteId}`);
            setSnackbar({ open: true, message: 'Loan deleted.', severity: 'success' });
            fetchLoans();
        } catch {
            setSnackbar({ open: true, message: 'Failed to delete loan.', severity: 'error' });
        } finally {
            setConfirmOpen(false);
            setDeleteId(null);
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontWeight={700} color="primary">Loans</Typography>
                    <Typography variant="body2" color="text.secondary">Track all book loan records</Typography>
                </Box>
                <Button
                    variant="contained" startIcon={<AddIcon />}
                    onClick={() => navigate('/loans/add')} sx={{ borderRadius: 2 }}
                >
                    Add New Loan
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f0f0f8' }}>
                                <TableCell><strong>Book Title</strong></TableCell>
                                <TableCell><strong>Member Name</strong></TableCell>
                                <TableCell><strong>Loan Date</strong></TableCell>
                                <TableCell><strong>Due Date</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                                <TableCell align="center"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loans.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                        No loans found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                loans.map((loan) => {
                                    const overdue = isOverdue(loan);
                                    return (
                                        <TableRow
                                            key={loan.id}
                                            sx={{ bgcolor: overdue ? '#fff5f5' : 'inherit' }}
                                            hover
                                        >
                                            <TableCell>{loan.bookTitle}</TableCell>
                                            <TableCell>{loan.memberName}</TableCell>
                                            <TableCell>{new Date(loan.loanDate).toLocaleDateString()}</TableCell>
                                            <TableCell sx={{ color: overdue ? '#b71c1c' : 'inherit', fontWeight: overdue ? 600 : 400 }}>
                                                {new Date(loan.dueDate).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={loan.isReturned ? 'Returned' : overdue ? 'Overdue' : 'Active'}
                                                    size="small"
                                                    color={loan.isReturned ? 'success' : overdue ? 'error' : 'warning'}
                                                    variant="filled"
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                {!loan.isReturned && (
                                                    <IconButton
                                                        color="success"
                                                        size="small"
                                                        title="Mark as Returned"
                                                        onClick={() => handleReturn(loan.id)}
                                                    >
                                                        <CheckCircleIcon />
                                                    </IconButton>
                                                )}
                                                <IconButton color="error" size="small" onClick={() => handleDeleteClick(loan.id)}>
                                                    <DeleteIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <ConfirmDialog
                open={confirmOpen}
                title="Delete Loan"
                message="Are you sure you want to delete this loan record?"
                onConfirm={handleDeleteConfirm}
                onCancel={() => { setConfirmOpen(false); setDeleteId(null); }}
            />

            <Snackbar open={snackbar.open} autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
