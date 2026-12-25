import { createContext, useCallback, useContext, useState } from 'react';
import { FiX } from 'react-icons/fi';

const ToastContext = createContext({ addToast: () => {} });

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => removeToast(id), 3600);
    }, [removeToast]);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div className='toast-stack' aria-live='polite'>
                {toasts.map((t) => (
                    <div key={t.id} className={`toast ${t.type}`}>
                        <span>{t.message}</span>
                        <button
                            className='icon-btn'
                            style={{ color: '#fff', width: 24, height: 24 }}
                            aria-label='Dismiss notification'
                            onClick={() => removeToast(t.id)}
                        >
                            <FiX size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => useContext(ToastContext);