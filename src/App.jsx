import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import BookForm from './pages/BookForm';
import Members from './pages/Members';
import MemberForm from './pages/MemberForm';
import Loans from './pages/Loans';
import LoanForm from './pages/LoanForm';
import Reports from './pages/Reports';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/add" element={<BookForm />} />
        <Route path="/books/edit/:id" element={<BookForm />} />
        <Route path="/members" element={<Members />} />
        <Route path="/members/add" element={<MemberForm />} />
        <Route path="/members/edit/:id" element={<MemberForm />} />
        <Route path="/loans" element={<Loans />} />
        <Route path="/loans/add" element={<LoanForm />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Layout>
  );
}
