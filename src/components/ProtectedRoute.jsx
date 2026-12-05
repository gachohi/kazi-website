
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ allowedTypes }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return <p>Checking your account...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

 if (!profile) {
  return <p>Loading your account profile...</p>
}

  if (
    allowedTypes &&
    !allowedTypes.includes(profile.account_type)
  ) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
