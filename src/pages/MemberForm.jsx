import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box, Typography, Paper, TextField, Button,
    RadioGroup, FormControlLabel, Radio, FormControl, FormLabel,
    CircularProgress, Alert, Snackbar, FormHelperText,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api from '../api/axios';

const defaultForm = { name: '', phone: '', joinDate: new Date(), membershipType: 'Regular' };

export default function MemberForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(isEdit);
    const [errors, setErrors] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        if (!isEdit) return;
        const fetchMember = async () => {
            try {
                const { data } = await api.get(`/members/${id}`);
                setForm({
                    name: data.name,
                    phone: data.phone || '',
                    joinDate: new Date(data.joinDate),
                    membershipType: data.membershipType,
                });
            } catch {
                setSnackbar({ open: true, message: 'Failed to load member.', severity: 'error' });
            } finally {
                setFetchLoading(false);
            }
        };
        fetchMember();
    }, [id, isEdit]);

    const validate = () => {
        const errs = {};
        if (!form.name.trim()) errs.name = 'Name is required';
        if (!form.joinDate) errs.joinDate = 'Join date is required';
        if (!form.membershipType) errs.membershipType = 'Membership type is required';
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
                name: form.name,
                phone: form.phone,
                joinDate: form.joinDate.toISOString(),
                membershipType: form.membershipType,
            };
            if (isEdit) {
                await api.put(`/members/${id}`, { ...payload, id: Number(id) });
            } else {
                await api.post('/members', payload);
            }
            navigate('/members');
        } catch (err) {
            const msg = err?.response?.data?.message || 'Operation failed.';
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
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/members')} color="inherit" sx={{ mb: 1 }}>
                Back
            </Button>
            <Typography variant="h4" fontWeight={700} color="primary" mb={0.5}>
                {isEdit ? 'Edit Member' : 'Add New Member'}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
                {isEdit ? 'Update member details.' : 'Fill in the details to add a new member.'}
            </Typography>

            <Paper sx={{ p: 4, borderRadius: 3 }} component="form" onSubmit={handleSubmit}>
                <TextField
                    fullWidth name="name" label="Name" value={form.name} onChange={handleChange}
                    error={Boolean(errors.name)} helperText={errors.name} margin="normal" required
                />
                <TextField
                    fullWidth name="phone" label="Phone (optional)" value={form.phone} onChange={handleChange}
                    margin="normal"
                />
                <Box mt={2} mb={1}>
                    <DatePicker
                        label="Join Date"
                        value={form.joinDate}
                        onChange={(newDate) => { setForm({ ...form, joinDate: newDate }); setErrors({ ...errors, joinDate: '' }); }}
                        slotProps={{
                            textField: {
                                fullWidth: true,
                                error: Boolean(errors.joinDate),
                                helperText: errors.joinDate,
                            },
                        }}
                    />
                </Box>
                <FormControl component="fieldset" margin="normal" error={Boolean(errors.membershipType)}>
                    <FormLabel component="legend">Membership Type *</FormLabel>
                    <RadioGroup row name="membershipType" value={form.membershipType} onChange={handleChange}>
                        <FormControlLabel value="Regular" control={<Radio />} label="Regular" />
                        <FormControlLabel value="VIP" control={<Radio />} label="VIP" />
                    </RadioGroup>
                    {errors.membershipType && <FormHelperText>{errors.membershipType}</FormHelperText>}
                </FormControl>

                <Box display="flex" gap={2} mt={3}>
                    <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth>
                        {loading ? <CircularProgress size={22} color="inherit" /> : isEdit ? 'Update Member' : 'Add Member'}
                    </Button>
                    <Button variant="outlined" size="large" onClick={() => navigate('/members')} fullWidth>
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
