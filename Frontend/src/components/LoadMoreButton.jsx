// "Load more" button used under every list (posts, comments, followers...)
const LoadMoreButton = ({ onClick, loading }) => {
    return (
        <div className='load-more'>
            <button className='btn btn-secondary' onClick={onClick} disabled={loading}>
                {loading ? 'Loading...' : 'Load more'}
            </button>
        </div>
    );
};

export default LoadMoreButton;
