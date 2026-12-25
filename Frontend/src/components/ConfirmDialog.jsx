import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

const ConfirmDialog = ({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel, loading = false }) => {
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') onCancel();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [onCancel]);

    return (
        <div className='modal-overlay' onClick={onCancel}>
            <div className='modal' role='dialog' aria-modal='true' aria-labelledby='ch-confirm-title' onClick={(e) => e.stopPropagation()}>
                <div className='modal-header'>
                    <h3 id='ch-confirm-title' className='ch-h2'>{title}</h3>
                    <button className='icon-btn' aria-label='Close dialog' onClick={onCancel}>
                        <FiX size={18} />
                    </button>
                </div>
                <div className='modal-body'>
                    <p className='ch-secondary' style={{ margin: 0 }}>{message}</p>
                </div>
                <div className='modal-footer'>
                    <button className='btn btn-secondary' onClick={onCancel} disabled={loading}>Cancel</button>
                    <button className={danger ? 'btn btn-danger' : 'btn btn-primary'} onClick={onConfirm} disabled={loading}>
                        {loading ? 'Working...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;