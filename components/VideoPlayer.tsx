import React, { useEffect, useState } from 'react';
import { Movie, Video } from '../types';
import { fetchMovieDetails } from '../services/tmdbService';

interface VideoPlayerProps {
    movie: Movie;
    onClose: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ movie, onClose }) => {
    const [videoKey, setVideoKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadVideo = async () => {
            setLoading(true);
            setError(null);
            
            try {
                let videos: Video[] = [];

                // 1. Try to use videos from props if available
                if (movie.videos?.results && movie.videos.results.length > 0) {
                    videos = movie.videos.results;
                } 
                // 2. If not, fetch fresh details from API
                else {
                    const details = await fetchMovieDetails(movie.id);
                    if (details.videos?.results) {
                        videos = details.videos.results;
                    }
                }

                // 3. Find the best video to play
                // Priority: YouTube Trailer > YouTube Teaser > Any YouTube Video
                const bestVideo = 
                    videos.find(v => v.site === 'YouTube' && v.type === 'Trailer') ||
                    videos.find(v => v.site === 'YouTube' && v.type === 'Teaser') ||
                    videos.find(v => v.site === 'YouTube');

                if (bestVideo) {
                    setVideoKey(bestVideo.key);
                } else {
                    setError("No trailer available for this movie.");
                }

            } catch (e) {
                console.error("Error loading video:", e);
                setError("Failed to load video. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        loadVideo();
    }, [movie.id]);

    return (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-fadeIn">
            {/* Player Toolbar */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black/90 to-transparent absolute top-0 w-full z-10">
                <button 
                    onClick={onClose}
                    className="flex items-center gap-2 text-white hover:text-primary transition-colors bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full backdrop-blur-md border border-white/10"
                >
                    <span className="material-symbols-outlined">arrow_back</span>
                    <span className="font-medium">Back to Feed</span>
                </button>
            </div>

            {/* Video Area */}
            <div className="flex-1 flex items-center justify-center w-full h-full relative bg-black">
                {loading ? (
                    <div className="flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/10 border-t-primary"></div>
                        <p className="text-gray-400 font-medium">Loading Trailer...</p>
                    </div>
                ) : error ? (
                    <div className="text-center p-8 max-w-md">
                        <span className="material-symbols-outlined text-6xl text-gray-700 mb-4">videocam_off</span>
                        <h2 className="text-2xl text-white font-bold mb-2">Unavailable</h2>
                        <p className="text-gray-400 mb-6">{error}</p>
                        <button 
                            onClick={onClose}
                            className="bg-white text-black px-6 py-2 rounded-full font-bold hover:bg-gray-200 transition-colors"
                        >
                            Close Player
                        </button>
                    </div>
                ) : videoKey ? (
                    <iframe
                        className="w-full h-full md:max-w-[90%] md:max-h-[90%] shadow-2xl"
                        // Added 'origin' to fix Error 153. Added 'enablejsapi' for better control support.
                        src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${window.location.origin}`}
                        title={movie.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                ) : null}
            </div>

            {/* Info Overlay */}
            {!loading && !error && (
                <div className="hidden md:block p-10 bg-gradient-to-t from-black via-black/80 to-transparent absolute bottom-0 w-full pointer-events-none">
                    <div className="max-w-5xl mx-auto pointer-events-auto">
                        <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">{movie.title}</h1>
                        <p className="text-gray-300 text-lg line-clamp-2 max-w-3xl drop-shadow-md">
                            {movie.overview}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};