import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Auth Pages
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// Common Components
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/common/Layout';

// Dashboard Pages
import Dashboard from './pages/Dashboard';
import BookingForm from './components/booking/BookingForm';
import BookingList from './components/booking/BookingList';
import BookingDetails from './components/booking/BookingDetails';

// Admin Pages
import UserManagement from './components/admin/UserManagement';
import PropertyManagement from './components/admin/PropertyManagement';
import ApprovalQueue from './components/admin/ApprovalQueue';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<BookingList />} />
            <Route path="bookings/new" element={<BookingForm />} />
            <Route path="bookings/:id" element={<BookingDetails />} />
            
            {/* Admin Routes */}
            <Route path="admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
            <Route path="admin/properties" element={<ProtectedRoute roles={['admin']}><PropertyManagement /></ProtectedRoute>} />
            <Route path="admin/approvals" element={<ProtectedRoute roles={['admin']}><ApprovalQueue /></ProtectedRoute>} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;