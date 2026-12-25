const Brand = ({ showText = true }) => (
    <span className='ch-brand'>
        <svg width='26' height='26' viewBox='0 0 28 28' fill='none' aria-hidden='true'>
            <line x1='8' y1='18' x2='14' y2='8' stroke='#C85A32' strokeWidth='2.2' strokeLinecap='round' />
            <line x1='14' y1='8' x2='21' y2='17' stroke='#C85A32' strokeWidth='2.2' strokeLinecap='round' />
            <line x1='8' y1='18' x2='21' y2='17' stroke='#171717' strokeWidth='2' strokeLinecap='round' opacity='0.28' />
            <circle cx='14' cy='8' r='3.6' fill='#C85A32' />
            <circle cx='8' cy='18' r='3.2' fill='#171717' />
            <circle cx='21' cy='17' r='3.2' fill='#171717' />
        </svg>
        {showText && <span>CommunityHub</span>}
    </span>
);

export default Brand;