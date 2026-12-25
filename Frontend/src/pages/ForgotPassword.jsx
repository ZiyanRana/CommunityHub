import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../services/auth.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const ForgotPassword = () => {
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');

        if (!email.trim()) {
            setError('Email is required!');
            return;
        }

        setLoading(true);

        try {
            await forgotPassword(email.trim());
            setStep(2);
        } catch (error) {
            console.error('Error sending reset OTP:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setError('');

        if (!otp.trim() || !newPassword) {
            setError('OTP and new password are required!');
            return;
        }
        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters long!');
            return;
        }

        setLoading(true);

        try {
            await resetPassword(email.trim(), otp.trim(), newPassword);
            navigate('/login', { state: { message: 'Password reset successfully, login with the new password!' } });
        } catch (error) {
            console.error('Error resetting password:', error);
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
                            Reset your password
                        </p>
                    </div>

                    {step === 1 ? (
                        <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <p className='ch-secondary ch-small ch-center' style={{ margin: 0 }}>
                                Enter your email and we will send you a code.
                            </p>
                            <div className='ch-field'>
                                <label className='ch-label' htmlFor='forgot-email'>Email</label>
                                <input
                                    id='forgot-email'
                                    className='input'
                                    type='email'
                                    placeholder='you@example.com'
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <button className='btn btn-primary btn-full' type='submit' disabled={loading}>
                                {loading ? 'Sending...' : 'Send code'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <p className='ch-secondary ch-small ch-center' style={{ margin: 0 }}>
                                Enter the code sent to {email} and a new password.
                            </p>
                            <div className='ch-field'>
                                <label className='ch-label' htmlFor='forgot-otp'>Verification code</label>
                                <input
                                    id='forgot-otp'
                                    className='input'
                                    placeholder='6 digit code'
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                />
                            </div>
                            <div className='ch-field'>
                                <label className='ch-label' htmlFor='forgot-password'>New password</label>
                                <input
                                    id='forgot-password'
                                    className='input'
                                    type='password'
                                    placeholder='New password'
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                            </div>
                            <button className='btn btn-primary btn-full' type='submit' disabled={loading}>
                                {loading ? 'Resetting...' : 'Reset password'}
                            </button>
                        </form>
                    )}

                    {error && <p className='error-text ch-center'>{error}</p>}
                </div>

                <div className='auth-form-card' style={{ padding: '16px 24px' }}>
                    <p className='ch-center ch-small' style={{ margin: 0 }}>
                        <Link to='/login' style={{ color: 'var(--accent)', fontWeight: 600 }}>
                            Back to login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
