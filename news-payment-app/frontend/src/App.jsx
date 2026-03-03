import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// Auth pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// User pages
import UserLayout from './components/layout/UserLayout'
import DashboardPage from './pages/user/DashboardPage'
import PaymentHistoryPage from './pages/user/PaymentHistoryPage'
import ProfilePage from './pages/user/ProfilePage'

// Admin pages
import AdminLayout from './components/layout/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminBills from './pages/admin/AdminBills'
import AdminRevenue from './pages/admin/AdminRevenue'
import AdminNewspapers from './pages/admin/AdminNewspapers'

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-ink-50">
    <div style={{
      width: 32, height: 32,
      border: '3px solid #e2e8f0',
      borderTopColor: '#2563eb',
      borderRadius: '50%',
      animation: 'spin 0.6s linear infinite'
    }} />
  </div>
)

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  if (!adminOnly && user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}

// Fixed GuestRoute - waits for loading to finish before deciding
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth()

  // While checking auth - show nothing (no flash, no redirect)
  if (loading) return <Spinner />

  // Only redirect if we are sure user is logged in
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />

  // Not logged in - show the page normally
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Guest routes */}
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

        {/* User routes */}
        <Route path="/" element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="history" element={<PaymentHistoryPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="newspapers" element={<AdminNewspapers />} />
          <Route path="bills" element={<AdminBills />} />
          <Route path="revenue" element={<AdminRevenue />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  )
}