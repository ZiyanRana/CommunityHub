import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiMessageCircle, FiMoreHorizontal, FiMapPin, FiEdit2, FiTrash2 } from 'react-icons/fi';
import Avatar from './Avatar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useToast } from './ToastContext.jsx';
import { useAuth } from '../context/auth.context.jsx';
import { likePost, unlikePost } from '../services/like.service.js';
import { editPost, deletePost } from '../services/post.service.js';
import { getErrorMessage } from '../utils/error.utils.js';
import { timeAgo } from '../utils/date.utils.js';
import { isVideoUrl } from '../utils/media.utils.js';

const PostCard = ({ post, onDelete, isDetail = false }) => {
    const { user } = useAuth();
    const { addToast } = useToast();

    const [postData, setPostData] = useState(post);
    const [isLiked, setIsLiked] = useState(post.isLiked || false);
    const [likeCount, setLikeCount] = useState(post.likeCount || 0);
    const [showMenu, setShowMenu] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [editForm, setEditForm] = useState({
        title: post.title || '',
        caption: post.caption || '',
        tags: (post.tags || []).join(', '),
        location: post.location || ''
    });

    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const creator = postData.creator;
    const creatorId = creator._id || creator;
    const creatorName = creator.username || 'user';
    const isOwner = creatorId === user.id;

    const handleLike = async () => {
        const prevLiked = isLiked;
        const prevCount = likeCount;

        // Optimistic update
        setIsLiked(!prevLiked);
        setLikeCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

        try {
            if (prevLiked) {
                await unlikePost(postData._id);
            } else {
                await likePost(postData._id);
            }
        } catch (error) {
            console.error('Error toggling like:', error);
            // Revert on failure
            setIsLiked(prevLiked);
            setLikeCount(prevCount);
            addToast(getErrorMessage(error), 'error');
        }
    };

    const handleEditChange = (e) => {
        setEditForm({ ...editForm, [e.target.name]: e.target.value });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();

        const tags = editForm.tags
            .split(',')
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean);

        try {
            const data = await editPost(postData._id, {
                title: editForm.title,
                caption: editForm.caption,
                tags,
                location: editForm.location
            });

            // Keep existing creator details
            setPostData({ ...postData, ...data.post, creator: postData.creator });
            setIsEditing(false);
            addToast('Post updated', 'success');
        } catch (error) {
            console.error('Error editing post:', error);
            addToast(getErrorMessage(error), 'error');
        }
    };

    const handleDeleteConfirm = async () => {
        setDeleting(true);

        try {
            await deletePost(postData._id);
            setConfirmDelete(false);
            addToast('Post deleted', 'success');
            if (onDelete) {
                onDelete(postData._id);
            }
        } catch (error) {
            console.error('Error deleting post:', error);
            addToast(getErrorMessage(error), 'error');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <article className='post-card'>
                <div className='post-header'>
                    <Link to={`/profile/${creatorId}`} className='post-header-user'>
                        <Avatar src={creator.profilePhoto} name={creatorName} size={38} />
                        <div>
                            <div className='post-header-meta'>
                                <span className='username'>{creatorName}</span>
                            </div>
                            {postData.location && (
                                <p className='post-location'>
                                    <FiMapPin size={12} /> {postData.location}
                                </p>
                            )}
                        </div>
                    </Link>

                    <div className='post-header-right'>
                        <span className='ch-meta ch-small'>{timeAgo(postData.createdAt)}</span>

                        {isOwner && (
                            <div className='menu-wrapper' ref={menuRef}>
                                <button
                                    className='icon-btn'
                                    aria-label='Post options'
                                    onClick={() => setShowMenu((prev) => !prev)}
                                >
                                    <FiMoreHorizontal size={18} />
                                </button>

                                {showMenu && (
                                    <div className='menu'>
                                        <button
                                            onClick={() => {
                                                setIsEditing(true);
                                                setShowMenu(false);
                                            }}
                                        >
                                            <FiEdit2 size={15} /> Edit
                                        </button>
                                        <button
                                            className='danger-text'
                                            onClick={() => {
                                                setShowMenu(false);
                                                setConfirmDelete(true);
                                            }}
                                        >
                                            <FiTrash2 size={15} /> Delete
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <Link to={`/post/${postData._id}`} className='post-media'>
                    {isVideoUrl(postData.fileUrl) ? (
                        <video src={postData.fileUrl} controls />
                    ) : (
                        <img src={postData.fileUrl} alt={postData.title || 'post'} loading='lazy' />
                    )}
                </Link>

                <div className='post-body'>
                    <div className='post-actions'>
                        <button
                            className={`icon-btn ${isLiked ? 'liked' : ''}`}
                            aria-label={isLiked ? 'Unlike post' : 'Like post'}
                            onClick={handleLike}
                        >
                            <FiHeart size={20} fill={isLiked ? 'currentColor' : 'none'} />
                        </button>
                        <span className='action-stat'>{likeCount}</span>

                        <Link to={`/post/${postData._id}`} className='icon-btn' aria-label='View comments'>
                            <FiMessageCircle size={20} />
                        </Link>
                        {postData.commentCount !== undefined && (
                            <span className='action-stat'>{postData.commentCount}</span>
                        )}
                    </div>

                    {isEditing ? (
                        <form className='edit-post-form' onSubmit={handleEditSubmit}>
                            <div className='ch-field'>
                                <label className='ch-label'>Title</label>
                                <input
                                    className='input'
                                    name='title'
                                    value={editForm.title}
                                    onChange={handleEditChange}
                                />
                            </div>
                            <div className='ch-field'>
                                <label className='ch-label'>Caption</label>
                                <textarea
                                    className='input'
                                    name='caption'
                                    value={editForm.caption}
                                    onChange={handleEditChange}
                                />
                            </div>
                            <div className='ch-field'>
                                <label className='ch-label'>Tags (comma-separated)</label>
                                <input
                                    className='input'
                                    name='tags'
                                    value={editForm.tags}
                                    onChange={handleEditChange}
                                />
                            </div>
                            <div className='ch-field'>
                                <label className='ch-label'>Location</label>
                                <input
                                    className='input'
                                    name='location'
                                    value={editForm.location}
                                    onChange={handleEditChange}
                                />
                            </div>
                            <div className='row-gap' style={{ marginTop: 8 }}>
                                <button className='btn btn-primary btn-sm' type='submit'>
                                    Save
                                </button>
                                <button
                                    className='btn btn-secondary btn-sm'
                                    type='button'
                                    onClick={() => setIsEditing(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <>
                            {postData.title && <p className='post-title'>{postData.title}</p>}
                            {postData.caption && (
                                <p className='post-caption'>
                                    <strong>{creatorName}</strong> {postData.caption}
                                    {postData.isEdited && <span className='ch-muted ch-small'> · edited</span>}
                                </p>
                            )}
                            {postData.tags && postData.tags.length > 0 && (
                                <div className='post-tags'>
                                    {postData.tags.map((tag) => (
                                        <Link
                                            key={tag}
                                            to={`/explore?q=${encodeURIComponent(tag)}&type=tags`}
                                            className='tag-pill'
                                        >
                                            #{tag}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {!isDetail && postData.commentCount > 0 && (
                        <Link to={`/post/${postData._id}`} className='view-comments'>
                            View all {postData.commentCount} comments
                        </Link>
                    )}
                </div>
            </article>

            {confirmDelete && (
                <ConfirmDialog
                    title='Delete post'
                    message='Are you sure you want to delete this post? This action cannot be undone.'
                    confirmLabel='Delete'
                    danger
                    loading={deleting}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setConfirmDelete(false)}
                />
            )}
        </>
    );
};

export default PostCard;
