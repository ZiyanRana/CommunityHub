import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/auth.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const Register = () => {
    const [form, setForm] = useState({ username: '', email: '', password: '', bio: '' });
    const [isPrivate, setIsPrivate] = useState(false);
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.username.trim() || !form.email.trim() || !form.password) {
            setError('Username, email and password are required!');
            return;
        }
        if (form.username.trim().length < 3 || form.username.trim().length > 20) {
            setError('Username must be between 3-20 characters long!');
            return;
        }
        if (form.password.length < 8) {
            setError('Password must be at least 8 characters long!');
            return;
        }

        const formData = new FormData();
        formData.append('username', form.username.trim());
        formData.append('email', form.email.trim());
        formData.append('password', form.password);

        if (form.bio.trim()) {
            formData.append('bio', form.bio.trim());
        }
        if (isPrivate) {
            formData.append('isPrivate', 'true');
        }
        if (profilePhoto) {
            formData.append('profilePhoto', profilePhoto);
        }

        setLoading(true);

        try {
            await registerUser(formData);
            navigate('/verify-otp', { state: { email: form.email.trim() } });
        } catch (error) {
            console.error('Error registering:', error);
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
                            Sign up to share photos and videos with your community.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='reg-email'>Email</label>
                            <input
                                id='reg-email'
                                className='input'
                                name='email'
                                placeholder='Email'
                                value={form.email}
                                onChange={handleChange}
                            />
                        </div>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='reg-username'>Username</label>
                            <input
                                id='reg-username'
                                className='input'
                                name='username'
                                placeholder='Username'
                                value={form.username}
                                onChange={handleChange}
                            />
                        </div>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='reg-password'>Password</label>
                            <input
                                id='reg-password'
                                className='input'
                                name='password'
                                type='password'
                                placeholder='Password (at least 8 characters)'
                                value={form.password}
                                onChange={handleChange}
                            />
                        </div>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='reg-bio'>Bio</label>
                            <input
                                id='reg-bio'
                                className='input'
                                name='bio'
                                placeholder='Bio (optional)'
                                maxLength={150}
                                value={form.bio}
                                onChange={handleChange}
                            />
                        </div>

                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='reg-photo'>Profile photo (optional)</label>
                            <input
                                id='reg-photo'
                                className='input'
                                type='file'
                                accept='image/*'
                                onChange={(e) => setProfilePhoto(e.target.files[0])}
                            />
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                            <input type='checkbox' checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
                            Make my account private
                        </label>

                        <button className='btn btn-primary btn-full' type='submit' disabled={loading}>
                            {loading ? 'Signing up...' : 'Sign up'}
                        </button>
                    </form>

                    {error && <p className='error-text ch-center'>{error}</p>}
                </div>

                <div className='auth-form-card' style={{ padding: '16px 24px' }}>
                    <p className='ch-center ch-small' style={{ margin: 0 }}>
                        Have an account?{' '}
                        <Link to='/login' style={{ color: 'var(--accent)', fontWeight: 600 }}>
                            Log in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
