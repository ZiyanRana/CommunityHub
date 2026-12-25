import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth.context.jsx';
import { loginUser } from '../services/auth.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const Login = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { saveLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const successMessage = location.state?.message;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!identifier.trim() || !password) {
            setError('Please enter your username or email and password!');
            return;
        }

        setLoading(true);

        try {
            const body = identifier.includes('@')
                ? { email: identifier.trim(), password }
                : { username: identifier.trim(), password };

            const data = await loginUser(body);

            saveLogin(data.token, data.user);
            navigate('/');
        } catch (error) {
            console.error('Error logging in:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='auth-centered'>
            <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className='auth-form-card'>
                    <div className='auth-form-card-header'>
                        <h1 className='ch-h1'>CommunityHub</h1>
                        <p className='ch-secondary ch-small' style={{ margin: 0 }}>
                            Sign in to continue
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='login-identifier'>Username or email</label>
                            <input
                                id='login-identifier'
                                className='input'
                                placeholder='Username or email'
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                            />
                        </div>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='login-password'>Password</label>
                            <input
                                id='login-password'
                                className='input'
                                type='password'
                                placeholder='Password'
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <button className='btn btn-primary btn-full' type='submit' disabled={loading}>
                            {loading ? 'Logging in...' : 'Log in'}
                        </button>
                    </form>

                    {successMessage && <p className='success-text ch-center'>{successMessage}</p>}
                    {error && <p className='error-text ch-center'>{error}</p>}
                    {error.includes('not verified') && (
                        <p className='ch-center' style={{ margin: 0 }}>
                            <Link to='/verify-otp' className='ch-secondary' style={{ fontWeight: 600 }}>
                                Verify your account
                            </Link>
                        </p>
                    )}

                    <p className='ch-center' style={{ margin: 0 }}>
                        <Link to='/forgot-password' className='ch-secondary ch-small'>
                            Forgot password?
                        </Link>
                    </p>
                </div>

                <div className='auth-form-card' style={{ padding: '16px 24px' }}>
                    <p className='ch-center ch-small' style={{ margin: 0 }}>
                        Don&apos;t have an account?{' '}
                        <Link to='/register' style={{ color: 'var(--accent)', fontWeight: 600 }}>
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;