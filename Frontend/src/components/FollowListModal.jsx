import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import UserListItem from './UserListItem.jsx';
import Loader from './Loader.jsx';
import LoadMoreButton from './LoadMoreButton.jsx';
import { getFollowers, getFollowing } from '../services/follow.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

// Popup showing the followers or following list of a user. type is 'followers' or 'following'
const FollowListModal = ({ userId, type, onClose }) => {
    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadUsers = async (pageNumber) => {
        setLoading(true);

        try {
            const data = type === 'followers' ? await getFollowers(userId, pageNumber) : await getFollowing(userId, pageNumber);
            const list = data.followers || data.following || [];

            // Each item looks like { follower: {...} } or { following: {...} }
            const newUsers = list.map((item) => item.follower || item.following);

            setUsers((previous) => (pageNumber === 1 ? newUsers : [...previous, ...newUsers]));
            setPage(pageNumber);
            setHasNext(data.pagination?.hasNextPage || false);
        } catch (error) {
            console.error('Error fetching follow list:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers(1);
    }, [userId, type]);

    return (
        <div className='modal-overlay' onClick={onClose}>
            <div className='modal' onClick={(e) => e.stopPropagation()}>
                <div className='modal-header'>
                    <h3>{type === 'followers' ? 'Followers' : 'Following'}</h3>
                    <button className='icon-btn' onClick={onClose}>
                        <FiX />
                    </button>
                </div>

                <div className='modal-body'>
                    {users.map((user) => (
                        <UserListItem key={user._id} user={user} onClick={onClose} />
                    ))}

                    {loading && <Loader />}
                    {error && <p className='error-text'>{error}</p>}
                    {!loading && !error && users.length === 0 && <p className='muted center'>Nobody here yet!</p>}
                    {!loading && hasNext && <LoadMoreButton onClick={() => loadUsers(page + 1)} loading={loading} />}
                </div>
            </div>
        </div>
    );
};

export default FollowListModal;
