import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, TextField, Select, MenuItem,
    FormControl, InputLabel, Table, TableHead, TableBody,
    TableRow, TableCell, TableContainer, Paper, IconButton,
    Chip, CircularProgress, Alert, Snackbar, InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import api from '../api/axios';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Books() {
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const [booksRes, catsRes] = await Promise.all([
                api.get('/books'),
                api.get('/categories'),
            ]);
            setBooks(booksRes.data);
            setCategories(catsRes.data);
        } catch {
            setError('Failed to load books.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBooks(); }, []);

    const filteredBooks = books.filter((b) => {
        const matchesSearch = b.title.toLowerCase().includes(search.toLowerCase());
        const matchesCat = categoryFilter === '' || b.categoryId === categoryFilter;
        return matchesSearch && matchesCat;
    });

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await api.delete(`/books/${deleteId}`);
            setSnackbar({ open: true, message: 'Book deleted successfully.', severity: 'success' });
            fetchBooks();
        } catch {
            setSnackbar({ open: true, message: 'Failed to delete book.', severity: 'error' });
        } finally {
            setConfirmOpen(false);
            setDeleteId(null);
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontWeight={700} color="primary">Books</Typography>
                    <Typography variant="body2" color="text.secondary">Manage your book collection</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/books/add')}
                    sx={{ borderRadius: 2 }}
                >
                    Add New Book
                </Button>
            </Box>

            <Paper sx={{ p: 2, mb: 2, borderRadius: 3 }}>
                <Box display="flex" gap={2} flexWrap="wrap">
                    <TextField
                        size="small"
                        placeholder="Search by title..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                        sx={{ minWidth: 220 }}
                    />
                    <FormControl size="small" sx={{ minWidth: 180 }}>
                        <InputLabel>Category</InputLabel>
                        <Select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            label="Category"
                        >
                            <MenuItem value="">All Categories</MenuItem>
                            {categories.map((c) => (
                                <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </Paper>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f0f0f8' }}>
                                <TableCell><strong>Title</strong></TableCell>
                                <TableCell><strong>Author</strong></TableCell>
                                <TableCell><strong>Category</strong></TableCell>
                                <TableCell><strong>Quantity</strong></TableCell>
                                <TableCell><strong>Year</strong></TableCell>
                                <TableCell align="center"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredBooks.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                        No books found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredBooks.map((book) => (
                                    <TableRow key={book.id} hover>
                                        <TableCell>{book.title}</TableCell>
                                        <TableCell>{book.author}</TableCell>
                                        <TableCell>
                                            <Chip label={book.categoryName} size="small" color="primary" variant="outlined" />
                                        </TableCell>
                                        <TableCell>{book.quantity}</TableCell>
                                        <TableCell>{book.year}</TableCell>
                                        <TableCell align="center">
                                            <IconButton color="primary" onClick={() => navigate(`/books/edit/${book.id}`)} size="small">
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton color="error" onClick={() => handleDeleteClick(book.id)} size="small">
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
                title="Delete Book"
                message="Are you sure you want to delete this book? This action cannot be undone."
                onConfirm={handleDeleteConfirm}
                onCancel={() => { setConfirmOpen(false); setDeleteId(null); }}
            />

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
