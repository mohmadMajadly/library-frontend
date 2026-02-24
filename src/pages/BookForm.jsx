import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box, Typography, Paper, TextField, Button,
    FormControl, InputLabel, Select, MenuItem,
    CircularProgress, Alert, Snackbar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api from '../api/axios';

const defaultForm = { title: '', author: '', categoryId: '', quantity: '', year: '' };

export default function BookForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const [form, setForm] = useState(defaultForm);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(isEdit);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        const init = async () => {
            try {
                const catsRes = await api.get('/categories');
                setCategories(catsRes.data);
                if (isEdit) {
                    const bookRes = await api.get(`/books/${id}`);
                    const b = bookRes.data;
                    setForm({
                        title: b.title,
                        author: b.author,
                        categoryId: b.categoryId,
                        quantity: b.quantity,
                        year: b.year,
                    });
                }
            } catch {
                setSnackbar({ open: true, message: 'Failed to load data.', severity: 'error' });
            } finally {
                setFetchLoading(false);
            }
        };
        init();
    }, [id, isEdit]);

    const validate = () => {
        const errs = {};
        if (!form.title.trim()) errs.title = 'Title is required';
        if (!form.author.trim()) errs.author = 'Author is required';
        if (!form.categoryId) errs.categoryId = 'Category is required';
        if (form.quantity === '' || form.quantity < 0) errs.quantity = 'Valid quantity is required';
        if (form.year === '') errs.year = 'Year is required';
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
            const payload = {
                ...form,
                categoryId: Number(form.categoryId),
                quantity: Number(form.quantity),
                year: Number(form.year),
            };
            if (isEdit) {
                await api.put(`/books/${id}`, { ...payload, id: Number(id) });
            } else {
                await api.post('/books', payload);
            }
            navigate('/books');
        } catch (err) {
            const msg = err?.response?.data?.message || (isEdit ? 'Failed to update book.' : 'Failed to create book.');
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
            <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/books')} color="inherit" sx={{ mr: 1 }}>
                    Back
                </Button>
            </Box>
            <Typography variant="h4" fontWeight={700} color="primary" mb={0.5}>
                {isEdit ? 'Edit Book' : 'Add New Book'}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
                {isEdit ? 'Update the book details below.' : 'Fill in the details to add a new book.'}
            </Typography>

            <Paper sx={{ p: 4, borderRadius: 3 }} component="form" onSubmit={handleSubmit}>
                <TextField
                    fullWidth name="title" label="Title" value={form.title} onChange={handleChange}
                    error={Boolean(errors.title)} helperText={errors.title}
                    margin="normal" required
                />
                <TextField
                    fullWidth name="author" label="Author" value={form.author} onChange={handleChange}
                    error={Boolean(errors.author)} helperText={errors.author}
                    margin="normal" required
                />
                <FormControl fullWidth margin="normal" error={Boolean(errors.categoryId)} required>
                    <InputLabel>Category</InputLabel>
                    <Select name="categoryId" value={form.categoryId} onChange={handleChange} label="Category">
                        {categories.map((c) => (
                            <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                        ))}
                    </Select>
                    {errors.categoryId && (
                        <Typography variant="caption" color="error" sx={{ ml: 1.5 }}>{errors.categoryId}</Typography>
                    )}
                </FormControl>
                <TextField
                    fullWidth name="quantity" label="Quantity" type="number" value={form.quantity}
                    onChange={handleChange} error={Boolean(errors.quantity)} helperText={errors.quantity}
                    margin="normal" required inputProps={{ min: 0 }}
                />
                <TextField
                    fullWidth name="year" label="Year" type="number" value={form.year}
                    onChange={handleChange} error={Boolean(errors.year)} helperText={errors.year}
                    margin="normal" required inputProps={{ min: 1000, max: 2100 }}
                />
                <Box display="flex" gap={2} mt={3}>
                    <Button
                        type="submit" variant="contained" size="large"
                        disabled={loading} fullWidth
                    >
                        {loading ? <CircularProgress size={22} color="inherit" /> : isEdit ? 'Update Book' : 'Add Book'}
                    </Button>
                    <Button variant="outlined" size="large" onClick={() => navigate('/books')} fullWidth>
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
