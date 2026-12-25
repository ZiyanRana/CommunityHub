import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiHome, FiCompass, FiUsers, FiSearch, FiPlus, FiUser, FiSettings, FiLogOut } from 'react-icons/fi';
import Brand from './Brand.jsx';
import Avatar from './Avatar.jsx';
import { useAuth } from '../context/auth.context.jsx';
import { logoutUser } from '../services/auth.service.js';

const Navbar = () => {
    const { user, clearLogin } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                navigate('/explore');
            }
            if (e.key === 'Escape') setMenuOpen(false);
        };
        const onClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('mousedown', onClick);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('mousedown', onClick);
        };
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (error) {
            console.error('Error logging out:', error);
        }
        clearLogin();
        navigate('/login');
    };

    return (
        <>
            <header className='ch-topbar'>
                <div className='ch-topbar-inner'>
                    <Link to='/' aria-label='CommunityHub home'>
                        <Brand />
                    </Link>

                    <nav className='ch-nav-center' aria-label='Primary'>
                        <NavLink to='/' end className={({ isActive }) => (isActive ? 'ch-nav-pill active' : 'ch-nav-pill')}>
                            <FiHome size={18} /> Home
                        </NavLink>
                        <NavLink to='/explore' className={({ isActive }) => (isActive ? 'ch-nav-pill active' : 'ch-nav-pill')}>
                            <FiCompass size={18} /> Explore
                        </NavLink>
                        <NavLink to='/requests' className={({ isActive }) => (isActive ? 'ch-nav-pill active' : 'ch-nav-pill')}>
                            <FiUsers size={18} /> Requests
                        </NavLink>
                    </nav>

                    <div className='ch-topbar-right'>
                        <button className='ch-search-trigger' onClick={() => navigate('/explore')} aria-label='Search'>
                            <FiSearch size={15} />
                            <span>Search</span>
                            <span className='ch-kbd'>⌘K</span>
                        </button>

                        <Link to='/create' className='btn btn-primary btn-sm ch-create-desktop'>
                            <FiPlus size={16} /> Create
                        </Link>

                        <div className='menu-wrapper' ref={menuRef}>
                            <button
                                className='icon-btn'
                                onClick={() => setMenuOpen((o) => !o)}
                                aria-label='Open account menu'
                                style={{ width: 'auto', padding: 2 }}
                            >
                                <Avatar src={user.profilePhoto} name={user.username} size={34} />
                            </button>

                            {menuOpen && (
                                <div className='menu'>
                                    <Link to={`/profile/${user.id}`} onClick={() => setMenuOpen(false)}>
                                        <FiUser size={16} /> Profile
                                    </Link>
                                    <Link to='/settings' onClick={() => setMenuOpen(false)}>
                                        <FiSettings size={16} /> Settings
                                    </Link>
                                    <button className='ch-muted' onClick={handleLogout}>
                                        <FiLogOut size={16} /> Log out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <nav className='ch-mobile-dock' aria-label='Mobile navigation'>
                <NavLink to='/' end className={({ isActive }) => (isActive ? 'ch-dock-link active' : 'ch-dock-link')} aria-label='Home'>
                    <FiHome size={20} />
                </NavLink>
                <NavLink to='/explore' className={({ isActive }) => (isActive ? 'ch-dock-link active' : 'ch-dock-link')} aria-label='Explore'>
                    <FiCompass size={20} />
                </NavLink>
                <Link to='/create' className='ch-dock-create' aria-label='Create post'>
                    <FiPlus size={22} />
                </Link>
                <NavLink to='/requests' className={({ isActive }) => (isActive ? 'ch-dock-link active' : 'ch-dock-link')} aria-label='Follow requests'>
                    <FiUsers size={20} />
                </NavLink>
                <NavLink to={`/profile/${user.id}`} className={({ isActive }) => (isActive ? 'ch-dock-link active' : 'ch-dock-link')} aria-label='Profile'>
                    <FiUser size={20} />
                </NavLink>
            </nav>
        </>
    );
};

export default Navbar;