import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUploadCloud, FiRefreshCw, FiX } from 'react-icons/fi';
import { createPost } from '../services/post.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const CreatePost = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({ title: '', caption: '', tags: '', location: '' });
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const validateAndSetFile = (selectedFile) => {
        if (!selectedFile) return;

        if (!selectedFile.type.startsWith('image/') && !selectedFile.type.startsWith('video/')) {
            setError('Invalid file type, please select an image or a video!');
            return;
        }
        if (selectedFile.size > MAX_FILE_SIZE) {
            setError('File is too large, maximum size is 20MB!');
            return;
        }

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setError('');
        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
    };

    const handleFileChange = (e) => {
        validateAndSetFile(e.target.files[0]);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files?.[0];
        validateAndSetFile(droppedFile);
    };

    const handleRemoveFile = () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }
        setFile(null);
        setPreview('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!file) {
            setError('Please select an image or a video first!');
            return;
        }

        const formData = new FormData();
        formData.append('post', file);
        formData.append('title', form.title.trim());
        formData.append('caption', form.caption.trim());
        formData.append('location', form.location.trim());

        form.tags
            .split(',')
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean)
            .forEach((tag) => formData.append('tags', tag));

        setLoading(true);

        try {
            const data = await createPost(formData);
            navigate(`/post/${data.post._id}`);
        } catch (error) {
            console.error('Error creating post:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className='page-header'>
                <div>
                    <h1 className='ch-h1'>Create post</h1>
                    <p className='ch-secondary' style={{ margin: '4px 0 0' }}>
                        Share a photo or video with the community.
                    </p>
                </div>
            </div>

            <form className='create-studio' onSubmit={handleSubmit}>
                <div>
                    <div
                        className={`dropzone${isDragging ? ' dragging' : ''}${preview ? ' has-file' : ''}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => !preview && fileInputRef.current?.click()}
                    >
                        {preview ? (
                            <>
                                {file?.type.startsWith('video/') ? (
                                    <video src={preview} controls />
                                ) : (
                                    <img src={preview} alt='Post preview' />
                                )}

                                <div className='dropzone-actions'>
                                    <button
                                        type='button'
                                        className='btn btn-secondary btn-sm'
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <FiRefreshCw size={14} /> Replace
                                    </button>
                                    <button
                                        type='button'
                                        className='btn btn-danger btn-sm'
                                        onClick={handleRemoveFile}
                                        aria-label='Remove media'
                                    >
                                        <FiX size={14} /> Remove
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <FiUploadCloud size={36} style={{ color: 'var(--accent)' }} />
                                <p style={{ fontWeight: 600, margin: 0 }}>
                                    Drop media here or choose from your device
                                </p>
                                <p className='ch-meta ch-small' style={{ margin: 0 }}>
                                    Images and videos up to 20MB
                                </p>
                            </>
                        )}

                        <input
                            ref={fileInputRef}
                            type='file'
                            accept='image/*,video/*'
                            onChange={handleFileChange}
                            hidden
                        />
                    </div>
                </div>

                <div className='settings-card'>
                    <div className='ch-field'>
                        <label className='ch-label' htmlFor='post-title'>Title</label>
                        <input
                            id='post-title'
                            className='input'
                            name='title'
                            placeholder='Give your post a title'
                            value={form.title}
                            onChange={handleChange}
                        />
                    </div>

                    <div className='ch-field'>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className='ch-label' htmlFor='post-caption'>Caption</label>
                            <span className='ch-meta ch-small'>{form.caption.length} chars</span>
                        </div>
                        <textarea
                            id='post-caption'
                            className='input'
                            name='caption'
                            placeholder='Write a caption...'
                            value={form.caption}
                            onChange={handleChange}
                        />
                    </div>

                    <div className='ch-field'>
                        <label className='ch-label' htmlFor='post-tags'>Tags</label>
                        <input
                            id='post-tags'
                            className='input'
                            name='tags'
                            placeholder='e.g. nature, travel, design'
                            value={form.tags}
                            onChange={handleChange}
                        />
                        <span className='ch-meta ch-small'>Separate tags with commas</span>
                    </div>

                    <div className='ch-field'>
                        <label className='ch-label' htmlFor='post-location'>Location</label>
                        <input
                            id='post-location'
                            className='input'
                            name='location'
                            placeholder='Add a location'
                            value={form.location}
                            onChange={handleChange}
                        />
                    </div>

                    {error && <p className='error-text'>{error}</p>}

                    <button className='btn btn-primary btn-full' type='submit' disabled={loading}>
                        {loading ? 'Sharing...' : 'Share post'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreatePost;
