import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { sendOtp, verifyOtp } from '../services/otp.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const OTP_LENGTH = 6;

const VerifyOtp = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const inputsRef = useRef([]);

    const [email, setEmail] = useState(location.state?.email || '');
    const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
    const [error, setError] = useState('');
    const [message, setMessage] = useState('We have sent a 6-digit verification code to your email.');
    const [loading, setLoading] = useState(false);

    const handleDigitChange = (index, value) => {
        const cleaned = value.replace(/\D/g, '');
        if (!cleaned) {
            const next = [...digits];
            next[index] = '';
            setDigits(next);
            return;
        }

        const next = [...digits];
        next[index] = cleaned[cleaned.length - 1];
        setDigits(next);

        if (index < OTP_LENGTH - 1) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !digits[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
        if (!pasted) return;

        const next = Array(OTP_LENGTH).fill('');
        pasted.split('').forEach((char, i) => {
            next[i] = char;
        });
        setDigits(next);

        const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
        inputsRef.current[focusIndex]?.focus();
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');

        const otp = digits.join('');

        if (!email.trim() || otp.length !== OTP_LENGTH) {
            setError('Please enter your email and all 6 digits of the code.');
            return;
        }

        setLoading(true);

        try {
            await verifyOtp(email.trim(), otp);
            navigate('/login', { state: { message: 'Account verified successfully, you can login now!' } });
        } catch (error) {
            console.error('Error verifying OTP:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError('');

        if (!email.trim()) {
            setError('Enter your email first!');
            return;
        }

        try {
            await sendOtp(email.trim());
            setMessage('A new 6-digit code has been sent to your email.');
        } catch (error) {
            console.error('Error sending OTP:', error);
            setError(getErrorMessage(error));
        }
    };

    return (
        <div className='auth-split'>
            <div className='auth-visual'>
                <Brand />
                <div>
                    <h1 className='ch-display'>One last step.</h1>
                    <p className='ch-secondary' style={{ maxWidth: 360, marginTop: 12 }}>
                        Verify your email address to join the conversation and start sharing with your community.
                    </p>
                </div>
                <span className='ch-meta ch-small'>CommunityHub</span>
            </div>

            <div className='auth-panel'>
                <div className='auth-form-card'>
                    <div>
                        <h2 className='ch-h1'>Verify your account</h2>
                        <p className='ch-secondary' style={{ margin: '6px 0 0', fontSize: 14 }}>
                            {message}
                        </p>
                    </div>

                    <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className='ch-field'>
                            <label className='ch-label' htmlFor='otp-email'>Email</label>
                            <input
                                id='otp-email'
                                className='input'
                                type='email'
                                placeholder='you@example.com'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className='ch-field'>
                            <label className='ch-label'>Verification code</label>
                            <div className='otp-grid' onPaste={handlePaste}>
                                {digits.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => (inputsRef.current[index] = el)}
                                        className='otp-box'
                                        type='text'
                                        inputMode='numeric'
                                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                                        maxLength={1}
                                        aria-label={`Digit ${index + 1}`}
                                        value={digit}
                                        onChange={(e) => handleDigitChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                    />
                                ))}
                            </div>
                        </div>

                        {error && <p className='error-text'>{error}</p>}

                        <button className='btn btn-primary btn-full' type='submit' disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify'}
                        </button>
                    </form>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5 }}>
                        <button type='button' className='btn-ghost' style={{ border: 'none', padding: 0, color: 'var(--accent)', fontWeight: 600 }} onClick={handleResend}>
                            Resend code
                        </button>
                        <Link to='/login' className='ch-secondary'>
                            Back to login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyOtp;
