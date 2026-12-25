import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/auth.context.jsx';

// Login, register etc. pages, logged in users are sent to the home page instead
const PublicRoute = () => {
    const { user } = useAuth();

    if (user) {
        return <Navigate to='/' replace />;
    }

    return <Outlet />;
};

export default PublicRoute;
