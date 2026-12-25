import { Link } from 'react-router-dom';
import Avatar from './Avatar.jsx';

// One row showing a user's photo and username. Buttons can be passed in as children.
const UserListItem = ({ user, onClick, children }) => {
    return (
        <div className='user-item'>
            <Link to={`/profile/${user._id}`} className='user-item-info' onClick={onClick}>
                <Avatar src={user.profilePhoto} name={user.username} size={44} />
                <div>
                    <p className='username'>{user.username}</p>
                    {user.followersCount !== undefined && (
                        <p className='muted small'>{user.followersCount} followers</p>
                    )}
                </div>
            </Link>
            {children}
        </div>
    );
};

export default UserListItem;
