import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className='auth-centered'>
            <div className='empty-state' style={{ maxWidth: 460, width: '100%' }}>
                <h1 className='ch-h1'>Page not found</h1>
                <p className='ch-secondary' style={{ margin: 0 }}>
                    The link you followed may be broken, or the page may have been removed.
                </p>
                <Link to='/' className='btn btn-primary'>
                    Go back home
                </Link>
            </div>
        </div>
    );
};

export default NotFound;
