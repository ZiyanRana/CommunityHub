import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import PostGrid from '../components/PostGrid.jsx';
import UserListItem from '../components/UserListItem.jsx';
import Loader from '../components/Loader.jsx';
import LoadMoreButton from '../components/LoadMoreButton.jsx';
import { getPosts } from '../services/post.service.js';
import { searchPosts, searchPostsByTag, searchPostsByLocation, searchAccounts } from '../services/search.service.js';
import { getErrorMessage } from '../utils/error.utils.js';

const searchTypes = [
    { value: 'accounts', label: 'Accounts' },
    { value: 'posts', label: 'Posts' },
    { value: 'tags', label: 'Tags' },
    { value: 'location', label: 'Location' }
];

const Explore = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const urlQuery = searchParams.get('q') || '';
    const urlType = searchParams.get('type') || 'accounts';

    const [query, setQuery] = useState(urlQuery);
    const [type, setType] = useState(urlType);
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [emptyMessage, setEmptyMessage] = useState('');

    const loadItems = async (pageNumber) => {
        setLoading(true);
        setError('');

        try {
            let data;

            if (!urlQuery) {
                data = await getPosts(pageNumber);
            } else if (urlType === 'accounts') {
                data = await searchAccounts(urlQuery, pageNumber);
            } else if (urlType === 'posts') {
                data = await searchPosts(urlQuery, pageNumber);
            } else if (urlType === 'tags') {
                data = await searchPostsByTag(urlQuery.replace('#', ''), pageNumber);
            } else {
                data = await searchPostsByLocation(urlQuery, pageNumber);
            }

            const newItems = data.users || data.posts || [];

            setItems((previous) => (pageNumber === 1 ? newItems : [...previous, ...newItems]));
            setEmptyMessage(data.message);
            setPage(pageNumber);
            setHasNext(data.pagination?.hasNextPage || false);
        } catch (error) {
            console.error('Error searching:', error);
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setQuery(urlQuery);
        setType(urlType);
        setItems([]);
        loadItems(1);
    }, [urlQuery, urlType]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const text = query.trim();

        if (text && text.length < 3) {
            setError('Search query must be between 3 and 50 characters!');
            return;
        }

        setSearchParams(text ? { q: text, type } : {});
    };

    return (
        <div className='explore'>
            <div className='page-header' style={{ marginBottom: 0 }}>
                <div>
                    <h1 className='ch-h1'>Explore</h1>
                    <p className='ch-secondary' style={{ margin: '4px 0 0' }}>
                        Discover accounts, tags, locations, and recent posts.
                    </p>
                </div>
            </div>

            <form className='search-bar-lg' onSubmit={handleSubmit}>
                <div className='search-box-lg'>
                    <FiSearch size={18} />
                    <input
                        placeholder='Search accounts, posts, tags, or locations...'
                        maxLength={50}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <button className='btn btn-primary' type='submit'>
                    Search
                </button>
            </form>

            <div className='segmented'>
                {searchTypes.map((searchType) => (
                    <button
                        key={searchType.value}
                        type='button'
                        className={type === searchType.value ? 'active' : ''}
                        onClick={() => setType(searchType.value)}
                    >
                        {searchType.label}
                    </button>
                ))}
            </div>

            {!urlQuery && <h2 className='ch-h2'>Latest posts</h2>}

            {urlQuery && urlType === 'accounts' ? (
                <div className='user-list'>
                    {items.map((account) => (
                        <UserListItem key={account._id} user={account} />
                    ))}
                </div>
            ) : (
                <PostGrid posts={items} editorial={!urlQuery} />
            )}

            {loading && <Loader />}
            {error && <p className='error-text ch-center'>{error}</p>}
            {!loading && !error && items.length === 0 && (
                <div className='empty-state'>
                    <h3 className='ch-h2'>Nothing found</h3>
                    <p className='ch-secondary' style={{ margin: 0 }}>
                        {emptyMessage || 'Try a different keyword or filter.'}
                    </p>
                </div>
            )}
            {!loading && hasNext && <LoadMoreButton onClick={() => loadItems(page + 1)} loading={loading} />}
        </div>
    );
};

export default Explore;
