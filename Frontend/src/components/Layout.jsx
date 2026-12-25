import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

const Layout = () => {
    return (
        <div className='ch-shell'>
            <Navbar />
            <main className='ch-main'>
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
