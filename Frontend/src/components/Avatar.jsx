// Shows the profile photo, or the first letter of the username if there is no photo
const Avatar = ({ src, name = '', size = 40 }) => {
    if (src) {
        return <img className='avatar' src={src} alt={name} style={{ width: size, height: size }} />;
    }

    return (
        <div className='avatar avatar-fallback' style={{ width: size, height: size, fontSize: size / 2.2 }}>
            {name ? name[0].toUpperCase() : '?'}
        </div>
    );
};

export default Avatar;
