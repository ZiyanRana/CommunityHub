import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Loader from './Loader.jsx';
import LoadMoreButton from './LoadMoreButton.jsx';
import { useToast } from './ToastContext.jsx';
import { useAuth } from '../context/auth.context.jsx';
import { getComments, addComment, editComment, deleteComment } from '../services/comment.service.js';
import { getErrorMessage } from '../utils/error.utils.js';
import { timeAgo } from '../utils/date.utils.js';

const Comments = ({ postId }) => {
    const { user } = useAuth();
    const { addToast } = useToast();

    const [comments, setComments] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadComments = async (pageNumber) => {
        setLoading(true);

        try {
            const data = await getComments(postId, pageNumber);
            const newComments = data.comments || [];

            setComments((previous) => (pageNumber === 1 ? newComments : [...previous, ...newComments]));
            setPage(pageNumber);
            setHasNext(data.pagination?.hasNextPage || false);
        } catch (error) {
            console.error('Error fetching comments:', error);
            addToast(getErrorMessage(error), 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComments(1);
    }, [postId]);

    const handleAdd = async (e) => {
        e.preventDefault();

        if (!newComment.trim()) {
            return;
        }

        try {
            const data = await addComment(postId, newComment.trim());

            const createdComment = {
                ...data.comment,
                user: { _id: user.id, username: user.username, profilePhoto: user.profilePhoto }
            };

            setComments((prev) => [createdComment, ...prev]);
            setNewComment('');
            addToast('Comment posted', 'success');
        } catch (error) {
            console.error('Error adding comment:', error);
            addToast(getErrorMessage(error), 'error');
        }
    };

    const handleEditSave = async (commentId) => {
        if (!editText.trim()) return;

        try {
            const data = await editComment(postId, commentId, editText.trim());

            setComments((prev) =>
                prev.map((comment) =>
                    comment._id === commentId ? { ...comment, comment: data.comment.comment, edited: true } : comment
                )
            );
            setEditingId(null);
            addToast('Comment updated', 'success');
        } catch (error) {
            console.error('Error editing comment:', error);
            addToast(getErrorMessage(error), 'error');
        }
    };

    const handleDeleteConfirm = async () => {
        if (!deleteTargetId) return;
        setDeleting(true);

        try {
            await deleteComment(postId, deleteTargetId);
            setComments((prev) => prev.filter((comment) => comment._id !== deleteTargetId));
            setDeleteTargetId(null);
            addToast('Comment deleted', 'success');
        } catch (error) {
            console.error('Error deleting comment:', error);
            addToast(getErrorMessage(error), 'error');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className='comments'>
            <form className='comment-form' onSubmit={handleAdd}>
                <input
                    className='input'
                    placeholder='Add a comment...'
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                />
                <button className='btn btn-primary' type='submit' disabled={!newComment.trim()}>
                    Post
                </button>
            </form>

            {comments.map((comment) => {
                const commentUser = comment.user;
                const commentUserId = commentUser._id || commentUser;
                const isOwner = commentUserId === user.id;

                return (
                    <div className='comment' key={comment._id}>
                        <Link to={`/profile/${commentUserId}`}>
                            <Avatar src={commentUser.profilePhoto} name={commentUser.username} size={32} />
                        </Link>

                        <div className='comment-content'>
                            {editingId === comment._id ? (
                                <div className='comment-edit'>
                                    <input
                                        className='input'
                                        value={editText}
                                        onChange={(e) => setEditText(e.target.value)}
                                    />
                                    <button className='btn btn-primary btn-sm' onClick={() => handleEditSave(comment._id)}>
                                        Save
                                    </button>
                                    <button className='btn btn-ghost btn-sm' onClick={() => setEditingId(null)}>
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <p style={{ margin: '0 0 2px' }}>
                                    <strong>{commentUser.username || 'user'}</strong> {comment.comment}
                                </p>
                            )}

                            <p className='ch-meta ch-small' style={{ margin: 0 }}>
                                {timeAgo(comment.createdAt)}
                                {comment.edited && ' · edited'}
                                {isOwner && editingId !== comment._id && (
                                    <>
                                        {' · '}
                                        <button
                                            className='btn-ghost'
                                            style={{ border: 'none', padding: 0, fontSize: 'inherit' }}
                                            onClick={() => {
                                                setEditingId(comment._id);
                                                setEditText(comment.comment);
                                            }}
                                        >
                                            Edit
                                        </button>
                                        {' · '}
                                        <button
                                            className='btn-ghost'
                                            style={{ border: 'none', padding: 0, fontSize: 'inherit', color: 'var(--danger)' }}
                                            onClick={() => setDeleteTargetId(comment._id)}
                                        >
                                            Delete
                                        </button>
                                    </>
                                )}
                            </p>
                        </div>
                    </div>
                );
            })}

            {loading && <Loader />}
            {!loading && comments.length === 0 && <p className='ch-muted ch-center'>No comments yet!</p>}
            {!loading && hasNext && <LoadMoreButton onClick={() => loadComments(page + 1)} loading={loading} />}

            {deleteTargetId && (
                <ConfirmDialog
                    title='Delete comment'
                    message='Are you sure you want to delete this comment?'
                    confirmLabel='Delete'
                    danger
                    loading={deleting}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setDeleteTargetId(null)}
                />
            )}
        </div>
    );
};

export default Comments;
