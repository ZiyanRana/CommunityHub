import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PostCard from '../components/PostCard.jsx';
import Comments from '../components/Comments.jsx';
import Loader from '../components/Loader.jsx';
import { getPost } from '../services/post.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const PostDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadPost = async () => {
            setLoading(true);
            setError('');

            try {
                const data = await getPost(id);
                setPost(data.post);
            } catch (error) {
                console.error('Error fetching post:', error);
                setError(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        loadPost();
    }, [id]);

    if (loading) {
        return <Loader />;
    }
    if (error) {
        return <p className='error-text ch-center'>{error}</p>;
    }
    if (!post) {
        return null;
    }

    return (
        <div className='ch-container-narrow' style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <PostCard key={post._id} post={post} isDetail={true} onDelete={() => navigate('/')} />
            <Comments postId={post._id} />
        </div>
    );
};

export default PostDetail;
