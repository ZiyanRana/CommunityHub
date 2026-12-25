import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/auth.context.jsx';

// Only lets logged in users see the pages inside it
const ProtectedRoute = () => {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to='/login' replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
