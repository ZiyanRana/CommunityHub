import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiLock, FiGlobe } from 'react-icons/fi';
import Avatar from '../components/Avatar.jsx';
import PostGrid from '../components/PostGrid.jsx';
import FollowListModal from '../components/FollowListModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loader from '../components/Loader.jsx';
import LoadMoreButton from '../components/LoadMoreButton.jsx';
import { useAuth } from '../context/auth.context.jsx';
import { getAccount } from '../services/account.service.js';
import { getUserPosts } from '../services/post.service.js';
import { followUser, unfollowUser } from '../services/follow.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const Profile = () => {
    const { id } = useParams();
    const { user } = useAuth();

    const [account, setAccount] = useState(null);
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loadingAccount, setLoadingAccount] = useState(true);
    const [loadingPosts, setLoadingPosts] = useState(true);
    const [followLoading, setFollowLoading] = useState(false);
    const [modalType, setModalType] = useState(null);
    const [confirmUnfollow, setConfirmUnfollow] = useState(false);
    const [error, setError] = useState('');

    const isOwnProfile = id === user.id;

    const loadPosts = async (pageNumber) => {
        setLoadingPosts(true);

        try {
            const data = await getUserPosts(id, pageNumber);
            const newPosts = data.posts || [];

            setPosts((previous) => (pageNumber === 1 ? newPosts : [...previous, ...newPosts]));
            setPage(pageNumber);
            setHasNext(data.pagination?.hasNextPage || false);
        } catch (error) {
            console.error('Error fetching user posts:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoadingPosts(false);
        }
    };

    useEffect(() => {
        const loadAccount = async () => {
            setLoadingAccount(true);
            setError('');
            setPosts([]);

            try {
                const data = await getAccount(id);
                setAccount(data.account);
                loadPosts(1);
            } catch (error) {
                console.error('Error fetching account:', error);
                setError(getErrorMessage(error));
            } finally {
                setLoadingAccount(false);
            }
        };

        loadAccount();
    }, [id]);

    const handleFollow = async () => {
        if (account.followStatus === 'accepted') {
            setConfirmUnfollow(true);
            return;
        }
        if (account.followStatus === 'pending') return;

        setFollowLoading(true);
        setError('');

        try {
            const data = await followUser(id);
            const status = data.follow.status;

            setAccount({
                ...account,
                followStatus: status,
                followersCount: status === 'accepted' ? account.followersCount + 1 : account.followersCount
            });
        } catch (error) {
            console.error('Error following user:', error);
            setError(getErrorMessage(error));
        } finally {
            setFollowLoading(false);
        }
    };

    const handleUnfollowConfirm = async () => {
        setFollowLoading(true);
        setError('');

        try {
            await unfollowUser(id);
            setAccount({
                ...account,
                followStatus: 'none',
                followersCount: Math.max(0, account.followersCount - 1)
            });
            setConfirmUnfollow(false);
        } catch (error) {
            console.error('Error unfollowing user:', error);
            setError(getErrorMessage(error));
        } finally {
            setFollowLoading(false);
        }
    };

    if (loadingAccount) {
        return <Loader />;
    }
    if (!account) {
        return <p className='error-text ch-center'>{error || 'Account not found!'}</p>;
    }

    const followStatus = account.followStatus || 'none';

    return (
        <div>
            <section className='profile-hero'>
                <Avatar src={account.profilePhoto} name={account.username} size={112} />

                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <h1 className='ch-h1'>{account.username}</h1>
                            <span className='privacy-pill'>
                                {account.isPrivate ? <FiLock size={12} /> : <FiGlobe size={12} />}
                                {account.isPrivate ? 'Private' : 'Public'}
                            </span>
                        </div>

                        {isOwnProfile ? (
                            <Link to='/settings' className='btn btn-secondary btn-sm'>
                                Edit profile
                            </Link>
                        ) : (
                            <button
                                className={followStatus === 'none' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                                onClick={handleFollow}
                                disabled={followLoading || followStatus === 'pending'}
                            >
                                {followStatus === 'accepted' && 'Following'}
                                {followStatus === 'pending' && 'Requested'}
                                {followStatus === 'none' && 'Follow'}
                            </button>
                        )}
                    </div>

                    <div className='profile-stats'>
                        <span className='stat-btn'>
                            <strong>{account.postsCount}</strong> posts
                        </span>
                        <button className='stat-btn' onClick={() => setModalType('followers')}>
                            <strong>{account.followersCount}</strong> followers
                        </button>
                        <button className='stat-btn' onClick={() => setModalType('following')}>
                            <strong>{account.followingCount}</strong> following
                        </button>
                    </div>

                    {account.bio && (
                        <p className='ch-secondary' style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                            {account.bio}
                        </p>
                    )}
                    {error && <p className='error-text' style={{ marginTop: 8 }}>{error}</p>}
                </div>
            </section>

            <PostGrid posts={posts} />

            {loadingPosts && <Loader />}
            {!loadingPosts && posts.length === 0 && (
                <div className='empty-state' style={{ marginTop: 16 }}>
                    <h3 className='ch-h2'>No posts yet</h3>
                    <p className='ch-secondary' style={{ margin: 0 }}>
                        {isOwnProfile
                            ? 'Share your first photo or video with the community.'
                            : `${account.username} hasn't posted yet.`}
                    </p>
                </div>
            )}
            {!loadingPosts && hasNext && <LoadMoreButton onClick={() => loadPosts(page + 1)} loading={loadingPosts} />}

            {modalType && <FollowListModal userId={id} type={modalType} onClose={() => setModalType(null)} />}

            {confirmUnfollow && (
                <ConfirmDialog
                    title={`Unfollow ${account.username}?`}
                    message='You will no longer see their posts in your home feed.'
                    confirmLabel='Unfollow'
                    loading={followLoading}
                    onConfirm={handleUnfollowConfirm}
                    onCancel={() => setConfirmUnfollow(false)}
                />
            )}
        </div>
    );
};

export default Profile;
