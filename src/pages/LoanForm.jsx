import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Paper, Button,
    FormControl, InputLabel, Select, MenuItem,
    CircularProgress, Alert, Snackbar, FormHelperText,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { addDays } from 'date-fns';
import api from '../api/axios';

export default function LoanForm() {
    const navigate = useNavigate();
    const today = new Date();

    const [form, setForm] = useState({
        bookId: '',
        memberId: '',
        loanDate: today,
        dueDate: addDays(today, 14),
    });
    const [books, setBooks] = useState([]);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        const init = async () => {
            try {
                const [booksRes, membersRes] = await Promise.all([
                    api.get('/books'),
                    api.get('/members'),
                ]);
                setBooks(booksRes.data);
                setMembers(membersRes.data);
            } catch {
                setSnackbar({ open: true, message: 'Failed to load books/members.', severity: 'error' });
            } finally {
                setFetchLoading(false);
            }
        };
        init();
    }, []);

    const validate = () => {
        const errs = {};
        if (!form.bookId) errs.bookId = 'Please select a book';
        if (!form.memberId) errs.memberId = 'Please select a member';
        if (!form.loanDate) errs.loanDate = 'Loan date is required';
        if (!form.dueDate) errs.dueDate = 'Due date is required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            await api.post('/loans', {
                bookId: Number(form.bookId),
                memberId: Number(form.memberId),
                loanDate: form.loanDate.toISOString(),
                dueDate: form.dueDate.toISOString(),
            });
            navigate('/loans');
        } catch (err) {
            const msg = err?.response?.data?.message || 'Failed to create loan.';
            setSnackbar({ open: true, message: msg, severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    if (fetchLoading) {
        return <Box display="flex" justifyContent="center" mt={8}><CircularProgress /></Box>;
    }

    return (
        <Box maxWidth={600}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/loans')} color="inherit" sx={{ mb: 1 }}>
                Back
            </Button>
            <Typography variant="h4" fontWeight={700} color="primary" mb={0.5}>Add New Loan</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>Create a new book loan record.</Typography>

            <Paper sx={{ p: 4, borderRadius: 3 }} component="form" onSubmit={handleSubmit}>
                <FormControl fullWidth margin="normal" error={Boolean(errors.bookId)} required>
                    <InputLabel>Book</InputLabel>
                    <Select name="bookId" value={form.bookId} onChange={handleChange} label="Book">
                        {books.map((b) => (
                            <MenuItem key={b.id} value={b.id}>{b.title} ({b.author})</MenuItem>
                        ))}
                    </Select>
                    {errors.bookId && <FormHelperText>{errors.bookId}</FormHelperText>}
                </FormControl>

                <FormControl fullWidth margin="normal" error={Boolean(errors.memberId)} required>
                    <InputLabel>Member</InputLabel>
                    <Select name="memberId" value={form.memberId} onChange={handleChange} label="Member">
                        {members.map((m) => (
                            <MenuItem key={m.id} value={m.id}>{m.name} ({m.membershipType})</MenuItem>
                        ))}
                    </Select>
                    {errors.memberId && <FormHelperText>{errors.memberId}</FormHelperText>}
                </FormControl>

                <Box mt={2} mb={1}>
                    <DatePicker
                        label="Loan Date"
                        value={form.loanDate}
                        onChange={(d) => { setForm({ ...form, loanDate: d }); setErrors({ ...errors, loanDate: '' }); }}
                        slotProps={{
                            textField: { fullWidth: true, error: Boolean(errors.loanDate), helperText: errors.loanDate },
                        }}
                    />
                </Box>

                <Box mt={2} mb={1}>
                    <DatePicker
                        label="Due Date"
                        value={form.dueDate}
                        onChange={(d) => { setForm({ ...form, dueDate: d }); setErrors({ ...errors, dueDate: '' }); }}
                        slotProps={{
                            textField: { fullWidth: true, error: Boolean(errors.dueDate), helperText: errors.dueDate },
                        }}
                    />
                </Box>

                <Box display="flex" gap={2} mt={3}>
                    <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth>
                        {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Loan'}
                    </Button>
                    <Button variant="outlined" size="large" onClick={() => navigate('/loans')} fullWidth>
                        Cancel
                    </Button>
                </Box>
            </Paper>

            <Snackbar open={snackbar.open} autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
