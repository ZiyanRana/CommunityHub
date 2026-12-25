import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicRoute from './components/PublicRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VerifyOtp from './pages/VerifyOtp.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import CreatePost from './pages/CreatePost.jsx';
import PostDetail from './pages/PostDetail.jsx';
import Profile from './pages/Profile.jsx';
import Settings from './pages/Settings.jsx';
import FollowRequests from './pages/FollowRequests.jsx';
import NotFound from './pages/NotFound.jsx';

const App = () => {
    return (
        <Routes>
            {/* Pages for logged out users */}
            <Route element={<PublicRoute />}>
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/verify-otp' element={<VerifyOtp />} />
                <Route path='/forgot-password' element={<ForgotPassword />} />
            </Route>

            {/* Pages for logged in users */}
            <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                    <Route path='/' element={<Home />} />
                    <Route path='/explore' element={<Explore />} />
                    <Route path='/create' element={<CreatePost />} />
                    <Route path='/post/:id' element={<PostDetail />} />
                    <Route path='/profile/:id' element={<Profile />} />
                    <Route path='/settings' element={<Settings />} />
                    <Route path='/requests' element={<FollowRequests />} />
                </Route>
            </Route>

            <Route path='*' element={<NotFound />} />
        </Routes>
    );
};

export default App;
