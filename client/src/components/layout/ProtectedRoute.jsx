import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowIncompleteOnboarding = false, requireAdmin = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#57534E]">
          <div className="w-5 h-5 rounded-full border-2 border-[#6D28D9] border-t-transparent animate-spin" />
          Loading your Kith space...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/auth?mode=login&next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (!allowIncompleteOnboarding && !user.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
