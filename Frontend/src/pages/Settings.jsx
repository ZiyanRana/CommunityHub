import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useAuth } from '../context/auth.context.jsx';
import { updateAccount, deactivateAccount, deleteAccount, toggleAccountPrivacy } from '../services/account.service.js';
import { logoutUser, logoutAllUsers } from '../services/auth.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const Settings = () => {
    const { user, updateUser, clearLogin } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ username: user.username, email: user.email, bio: user.bio || '' });
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        // Only send the fields that were changed; the backend rejects unchanged values
        const formData = new FormData();

        if (form.username.trim() !== user.username) {
            formData.append('name', form.username.trim());
        }
        if (form.email.trim() !== user.email) {
            formData.append('mail', form.email.trim());
        }
        if (form.bio.trim() !== (user.bio || '')) {
            formData.append('bio', form.bio.trim());
        }
        if (profilePhoto) {
            formData.append('profilePhoto', profilePhoto);
        }

        if ([...formData.keys()].length === 0) {
            setError('Nothing to update!');
            return;
        }

        setLoading(true);

        try {
            const data = await updateAccount(formData);
            const account = data.updatedAccount;

            updateUser({
                username: account.username,
                email: account.email,
                bio: account.bio,
                profilePhoto: account.profilePhoto,
                isPrivate: account.isPrivate
            });
            setProfilePhoto(null);
            setMessage('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating account:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePrivacy = async () => {
        setMessage('');
        setError('');

        try {
            const data = await toggleAccountPrivacy();
            updateUser({ isPrivate: data.updatedAccount.isPrivate });
            setMessage(data.updatedAccount.isPrivate ? 'Your account is now private!' : 'Your account is now public!');
        } catch (error) {
            console.error('Error changing privacy:', error);
            setError(getErrorMessage(error));
        }
    };

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (error) {
            console.error('Error logging out:', error);
        }

        clearLogin();
        navigate('/login');
    };

    const executeConfirmedAction = async () => {
        if (!confirmAction) return;
        setActionLoading(true);
        setError('');

        try {
            if (confirmAction === 'logoutAll') {
                await logoutAllUsers();
            } else if (confirmAction === 'deactivate') {
                await deactivateAccount();
            } else if (confirmAction === 'delete') {
                await deleteAccount();
            }

            setConfirmAction(null);
            clearLogin();
            navigate('/login');
        } catch (error) {
            console.error(`Error executing ${confirmAction}:`, error);
            setError(getErrorMessage(error));
            setConfirmAction(null);
        } finally {
            setActionLoading(false);
        }
    };

    const dialogConfig = {
        logoutAll: {
            title: 'Log out from all devices?',
            message: 'You will be signed out of every active session on all devices.',
            confirmLabel: 'Log out all',
            danger: false
        },
        deactivate: {
            title: 'Deactivate account?',
            message: 'Your profile will be hidden until you log back in.',
            confirmLabel: 'Deactivate',
            danger: true
        },
        delete: {
            title: 'Delete account permanently?',
            message: 'This action cannot be undone and all your posts and profile data will be removed.',
            confirmLabel: 'Delete permanently',
            danger: true
        }
    };

    const activeDialog = confirmAction ? dialogConfig[confirmAction] : null;

    return (
        <div className='settings-wrap'>
            <div>
                <h1 className='ch-h1'>Settings</h1>
                <p className='ch-secondary' style={{ margin: '4px 0 0' }}>
                    Manage your profile, privacy, and account security.
                </p>
            </div>

            {message && <p className='success-text'>{message}</p>}
            {error && <p className='error-text'>{error}</p>}

            <section className='settings-card'>
                <h2 className='ch-h2'>Account & Profile</h2>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Avatar src={user.profilePhoto} name={user.username} size={64} />
                    <label className='btn btn-secondary btn-sm' style={{ cursor: 'pointer' }}>
                        {profilePhoto ? profilePhoto.name : 'Change profile photo'}
                        <input type='file' accept='image/*' hidden onChange={(e) => setProfilePhoto(e.target.files[0])} />
                    </label>
                </div>

                <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className='ch-field'>
                        <label className='ch-label' htmlFor='settings-username'>Username</label>
                        <input id='settings-username' className='input' name='username' value={form.username} onChange={handleChange} />
                    </div>

                    <div className='ch-field'>
                        <label className='ch-label' htmlFor='settings-email'>Email</label>
                        <input id='settings-email' className='input' name='email' value={form.email} onChange={handleChange} />
                    </div>

                    <div className='ch-field'>
                        <label className='ch-label' htmlFor='settings-bio'>Bio</label>
                        <textarea id='settings-bio' className='input' name='bio' maxLength={150} value={form.bio} onChange={handleChange} />
                    </div>

                    <div>
                        <button className='btn btn-primary' type='submit' disabled={loading}>
                            {loading ? 'Saving...' : 'Save changes'}
                        </button>
                    </div>
                </form>
            </section>

            <section className='settings-card'>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                        <h2 className='ch-h2'>Private account</h2>
                        <p className='ch-secondary' style={{ margin: '4px 0 0', fontSize: 13.5 }}>
                            When private, only approved followers can see your posts.
                        </p>
                    </div>
                    <button
                        type='button'
                        role='switch'
                        aria-checked={Boolean(user.isPrivate)}
                        aria-label='Toggle private account'
                        className='toggle'
                        onClick={handleTogglePrivacy}
                    />
                </div>
            </section>

            <section className='settings-card'>
                <h2 className='ch-h2'>Security & Sessions</h2>
                <div className='row-gap'>
                    <button className='btn btn-secondary' onClick={handleLogout}>
                        Log out
                    </button>
                    <button className='btn btn-secondary' onClick={() => setConfirmAction('logoutAll')}>
                        Log out from all devices
                    </button>
                </div>
            </section>

            <section className='settings-card danger'>
                <h2 className='ch-h2' style={{ color: 'var(--danger)' }}>Danger Zone</h2>
                <p className='ch-secondary' style={{ margin: 0, fontSize: 13.5 }}>
                    Deactivating temporarily hides your account. Deleting permanently removes it.
                </p>
                <div className='row-gap'>
                    <button className='btn btn-danger-outline' onClick={() => setConfirmAction('deactivate')}>
                        Deactivate account
                    </button>
                    <button className='btn btn-danger' onClick={() => setConfirmAction('delete')}>
                        Delete account
                    </button>
                </div>
            </section>

            {activeDialog && (
                <ConfirmDialog
                    title={activeDialog.title}
                    message={activeDialog.message}
                    confirmLabel={activeDialog.confirmLabel}
                    danger={activeDialog.danger}
                    loading={actionLoading}
                    onConfirm={executeConfirmedAction}
                    onCancel={() => setConfirmAction(null)}
                />
            )}
        </div>
    );
};

export default Settings;
