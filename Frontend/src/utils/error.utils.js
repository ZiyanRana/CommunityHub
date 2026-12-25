// Gets the message sent by the backend, or a default one if there is none
export const getErrorMessage = (error) => {
    return error.response?.data?.message || 'Something went wrong, please try again!';
};
