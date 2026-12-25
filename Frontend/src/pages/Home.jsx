import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PostCard from '../components/PostCard.jsx';
import Loader from '../components/Loader.jsx';
import LoadMoreButton from '../components/LoadMoreButton.jsx';
import { getPosts } from '../services/post.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadPosts = async (pageNumber) => {
        setLoading(true);
        setError('');

        try {
            const data = await getPosts(pageNumber);
            const newPosts = data.posts || [];

            setPosts((previous) => (pageNumber === 1 ? newPosts : [...previous, ...newPosts]));
            setPage(pageNumber);
            setHasNext(data.pagination?.hasNextPage || false);
        } catch (error) {
            console.error('Error fetching posts:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPosts(1);
    }, []);

    const handleDelete = (postId) => {
        setPosts(posts.filter((post) => post._id !== postId));
    };

    return (
        <div className='feed'>
            {posts.map((post) => (
                <PostCard key={post._id} post={post} onDelete={handleDelete} />
            ))}

            {loading && <Loader />}
            {error && <p className='error-text ch-center'>{error}</p>}

            {!loading && !error && posts.length === 0 && (
                <div className='empty-state'>
                    <h2 className='ch-h2'>No posts yet</h2>
                    <p className='ch-secondary' style={{ margin: 0 }}>
                        Be the first one to share something with the community.
                    </p>
                    <Link to='/create' className='btn btn-primary'>
                        Create a post
                    </Link>
                </div>
            )}

            {!loading && hasNext && <LoadMoreButton onClick={() => loadPosts(page + 1)} loading={loading} />}
        </div>
    );
};

export default Home;
