import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export function ProtectedRoute({ children, requireProfileComplete = false }) {
  const { isAuthenticated, isInitializing, profileCompleted } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#070A10] text-[#F4F6FA]">
        <Loader2 className="h-6 w-6 animate-spin text-[#3B82F6]" />
        <p className="mt-3 font-mono text-xs text-slate-400">
          Verifying workspace session...
        </p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (requireProfileComplete && profileCompleted === false) {
    return <Navigate to="/profile-setup" replace />
  }

  return children
}
