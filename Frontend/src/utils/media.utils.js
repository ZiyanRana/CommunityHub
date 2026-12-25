// Checks if a file url is a video, so we know whether to show <video> or <img>
export const isVideoUrl = (url = '') => {
    return /\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(url);
};
