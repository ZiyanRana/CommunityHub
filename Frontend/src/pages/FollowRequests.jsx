import { useEffect, useState } from 'react';
import UserListItem from '../components/UserListItem.jsx';
import Loader from '../components/Loader.jsx';
import LoadMoreButton from '../components/LoadMoreButton.jsx';
import { getFollowRequests, acceptFollowRequest, declineFollowRequest } from '../services/follow.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const FollowRequests = () => {
    const [requests, setRequests] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadRequests = async (pageNumber) => {
        setLoading(true);

        try {
            const data = await getFollowRequests(pageNumber);
            const newRequests = data.followRequests || [];

            setRequests((previous) => (pageNumber === 1 ? newRequests : [...previous, ...newRequests]));
            setPage(pageNumber);
            setHasNext(data.pagination?.hasNextPage || false);
        } catch (error) {
            console.error('Error fetching follow requests:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests(1);
    }, []);

    const handleAction = async (followerId, action) => {
        setError('');

        try {
            if (action === 'accept') {
                await acceptFollowRequest(followerId);
            } else {
                await declineFollowRequest(followerId);
            }

            setRequests(requests.filter((request) => request.follower._id !== followerId));
        } catch (error) {
            console.error(`Error trying to ${action} follow request:`, error);
            setError(getErrorMessage(error));
        }
    };

    return (
        <div className='ch-container-narrow'>
            <div className='page-header'>
                <div>
                    <h1 className='ch-h1'>Follow requests</h1>
                    <p className='ch-secondary' style={{ margin: '4px 0 0' }}>
                        Review incoming requests to follow your private account.
                    </p>
                </div>
            </div>

            <div className='user-list'>
                {requests.map((request) => (
                    <UserListItem key={request._id} user={request.follower}>
                        <div className='row-gap'>
                            <button className='btn btn-primary btn-sm' onClick={() => handleAction(request.follower._id, 'accept')}>
                                Accept
                            </button>
                            <button
                                className='btn btn-secondary btn-sm'
                                onClick={() => handleAction(request.follower._id, 'decline')}
                            >
                                Decline
                            </button>
                        </div>
                    </UserListItem>
                ))}
            </div>

            {loading && <Loader />}
            {error && <p className='error-text ch-center' style={{ marginTop: 12 }}>{error}</p>}
            {!loading && !error && requests.length === 0 && (
                <div className='empty-state'>
                    <h3 className='ch-h2'>No follow requests</h3>
                    <p className='ch-secondary' style={{ margin: 0 }}>
                        When someone requests to follow you, it will appear here.
                    </p>
                </div>
            )}
            {!loading && hasNext && <LoadMoreButton onClick={() => loadRequests(page + 1)} loading={loading} />}
        </div>
    );
};

export default FollowRequests;
