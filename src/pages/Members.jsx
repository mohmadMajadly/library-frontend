import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Table, TableHead, TableBody,
    TableRow, TableCell, TableContainer, Paper, IconButton,
    Chip, CircularProgress, Alert, Snackbar,
    RadioGroup, FormControlLabel, Radio, FormControl, FormLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '../api/axios';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Members() {
    const navigate = useNavigate();
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchMembers = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/members');
            setMembers(data);
        } catch {
            setError('Failed to load members.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMembers(); }, []);

    const filteredMembers = members.filter((m) =>
        filter === 'All' ? true : m.membershipType === filter
    );

    const handleDeleteClick = (id) => { setDeleteId(id); setConfirmOpen(true); };

    const handleDeleteConfirm = async () => {
        try {
            await api.delete(`/members/${deleteId}`);
            setSnackbar({ open: true, message: 'Member deleted successfully.', severity: 'success' });
            fetchMembers();
        } catch {
            setSnackbar({ open: true, message: 'Failed to delete member.', severity: 'error' });
        } finally {
            setConfirmOpen(false);
            setDeleteId(null);
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontWeight={700} color="primary">Members</Typography>
                    <Typography variant="body2" color="text.secondary">Manage library members</Typography>
                </Box>
                <Button
                    variant="contained" startIcon={<AddIcon />}
                    onClick={() => navigate('/members/add')} sx={{ borderRadius: 2 }}
                >
                    Add New Member
                </Button>
            </Box>

            <Paper sx={{ p: 2, mb: 2, borderRadius: 3 }}>
                <FormControl component="fieldset">
                    <FormLabel component="legend" sx={{ fontSize: 14, mb: 0.5 }}>Filter by Membership Type</FormLabel>
                    <RadioGroup row value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <FormControlLabel value="All" control={<Radio size="small" />} label="All" />
                        <FormControlLabel value="Regular" control={<Radio size="small" />} label="Regular" />
                        <FormControlLabel value="VIP" control={<Radio size="small" />} label="VIP" />
                    </RadioGroup>
                </FormControl>
            </Paper>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f0f0f8' }}>
                                <TableCell><strong>Name</strong></TableCell>
                                <TableCell><strong>Phone</strong></TableCell>
                                <TableCell><strong>Join Date</strong></TableCell>
                                <TableCell><strong>Membership Type</strong></TableCell>
                                <TableCell align="center"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredMembers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                        No members found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredMembers.map((m) => (
                                    <TableRow key={m.id} hover>
                                        <TableCell>{m.name}</TableCell>
                                        <TableCell>{m.phone || '—'}</TableCell>
                                        <TableCell>{new Date(m.joinDate).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={m.membershipType}
                                                size="small"
                                                color={m.membershipType === 'VIP' ? 'secondary' : 'default'}
                                                variant={m.membershipType === 'VIP' ? 'filled' : 'outlined'}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton color="primary" onClick={() => navigate(`/members/edit/${m.id}`)} size="small">
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton color="error" onClick={() => handleDeleteClick(m.id)} size="small">
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <ConfirmDialog
                open={confirmOpen}
                title="Delete Member"
                message="Are you sure you want to delete this member?"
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
