import { Link } from 'react-router-dom';
import { FiHeart, FiMessageCircle, FiVideo } from 'react-icons/fi';
import { isVideoUrl } from '../utils/media.utils.js';

// Responsive media grid (supports editorial rhythm on Explore discovery view)
const PostGrid = ({ posts, editorial = false }) => {
    return (
        <div className={`post-grid${editorial ? ' editorial' : ''}`}>
            {posts.map((post) => {
                const isVideo = isVideoUrl(post.fileUrl);

                return (
                    <Link to={`/post/${post._id}`} key={post._id} className='grid-item'>
                        {isVideo ? (
                            <video src={post.fileUrl} muted preload='metadata' />
                        ) : (
                            <img src={post.fileUrl} alt={post.title || 'post'} loading='lazy' />
                        )}

                        {isVideo && (
                            <span className='grid-video-badge' aria-label='Video post'>
                                <FiVideo size={14} />
                            </span>
                        )}

                        <div className='grid-overlay'>
                            <span>
                                <FiHeart size={16} /> {post.likeCount ?? 0}
                            </span>
                            <span>
                                <FiMessageCircle size={16} /> {post.commentCount ?? 0}
                            </span>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
};

export default PostGrid;
