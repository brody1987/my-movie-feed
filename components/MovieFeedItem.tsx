import React, { useEffect, useState } from 'react';
import { Movie, Cast, Crew } from '../types';
import { getImageUrl, fetchMovieDetails } from '../services/tmdbService';

interface MovieFeedItemProps {
    movie: Movie;
    isSaved: boolean;
    onToggleSave: (movie: Movie) => void;
    onPlay: (movie: Movie) => void;
}

export const MovieFeedItem: React.FC<MovieFeedItemProps> = ({ movie: initialMovie, isSaved, onToggleSave, onPlay }) => {
    const [details, setDetails] = useState<Movie | null>(null);
    const [loading, setLoading] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const loadDetails = async () => {
            try {
                // To avoid hitting rate limits instantly for all items, we might want to delay slightly or just fire.
                // For this demo, we fire immediately but handle errors gracefully.
                const data = await fetchMovieDetails(initialMovie.id);
                if (isMounted) {
                    setDetails(data);
                    setLoading(false);
                }
            } catch (error) {
                if (isMounted) setLoading(false);
            }
        };

        loadDetails();
        return () => { isMounted = false; };
    }, [initialMovie.id]);

    const movie = details || initialMovie; // Use details if loaded, else fallback
    const director = movie.credits?.crew?.find((c: Crew) => c.job === 'Director');
    const cast = movie.credits?.cast?.slice(0, 5) || [];
    const review = movie.reviews?.results?.[0];
    const genres = movie.genres?.map(g => g.name).join(', ') || 'Loading genres...';

    // Format date nicely
    const date = new Date(movie.release_date);
    const timeAgo = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    const formattedDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="bg-[#1f1f1f] border border-white/5 rounded-xl mb-6 overflow-hidden shadow-xl max-w-2xl mx-auto w-full">
            {/* Header: User Profile Style */}
            <div className="flex items-center gap-3 p-4">
                <div className="h-10 w-10 rounded-full overflow-hidden border border-white/10 shrink-0">
                    <img src={getImageUrl(movie.poster_path, 'w500')} alt="Avatar" className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold truncate leading-tight">{movie.title}</h3>
                    <div className="flex items-center text-xs text-gray-400 gap-2">
                        <span>{formattedDate}</span>
                        <span>•</span>
                        <span className="material-symbols-outlined text-[14px]">public</span>
                        {director && (
                            <>
                                <span>•</span>
                                <span className="text-primary truncate">Dir. {director.name}</span>
                            </>
                        )}
                    </div>
                </div>
                <button className="text-gray-400 hover:text-white">
                    <span className="material-symbols-outlined">more_horiz</span>
                </button>
            </div>

            {/* Description (Caption) */}
            <div className="px-4 pb-3">
                <p className="text-gray-300 text-sm leading-relaxed">
                    {isExpanded ? movie.overview : `${movie.overview.slice(0, 150)}...`}
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)} 
                        className="text-gray-500 hover:text-gray-300 ml-1 font-medium text-xs"
                    >
                        {isExpanded ? 'See less' : 'See more'}
                    </button>
                </p>
                {/* Genres Tags */}
                <div className="flex flex-wrap gap-2 mt-3">
                    {movie.genres?.slice(0,3).map(g => (
                        <span key={g.id} className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                            #{g.name.replace(/\s+/g, '')}
                        </span>
                    ))}
                </div>
            </div>

            {/* Main Content (Image) */}
            <div 
                className="relative group cursor-pointer aspect-video bg-black"
                onClick={() => onPlay(movie)}
            >
                <img 
                    src={getImageUrl(movie.backdrop_path || movie.poster_path, 'original')} 
                    alt={movie.title} 
                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                    <div className="h-16 w-16 bg-primary/90 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-white text-4xl icon-filled pl-1">play_arrow</span>
                    </div>
                </div>
            </div>

            {/* Stats Bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                    <div className="flex -space-x-2">
                        <span className="h-5 w-5 rounded-full bg-primary flex items-center justify-center border border-[#1f1f1f]">
                            <span className="material-symbols-outlined text-[10px] text-white icon-filled">thumb_up</span>
                        </span>
                        <span className="h-5 w-5 rounded-full bg-yellow-500 flex items-center justify-center border border-[#1f1f1f]">
                            <span className="material-symbols-outlined text-[10px] text-black icon-filled">star</span>
                        </span>
                    </div>
                    <span className="ml-2 hover:underline cursor-pointer">{movie.vote_average.toFixed(1)} rating</span>
                </div>
                <div className="flex gap-4">
                    <span className="hover:underline cursor-pointer">{movie.videos?.results.length || 0} videos</span>
                    <span className="hover:underline cursor-pointer">{movie.reviews?.results.length || 0} reviews</span>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center px-2 py-1 border-b border-white/5">
                <button 
                    onClick={() => onToggleSave(initialMovie)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-white/5 transition-colors ${isSaved ? 'text-primary' : 'text-gray-400'}`}
                >
                    <span className={`material-symbols-outlined ${isSaved ? 'icon-filled' : ''}`}>
                        {isSaved ? 'bookmark_added' : 'bookmark_add'}
                    </span>
                    <span className="font-medium text-sm">{isSaved ? 'Saved' : 'Save'}</span>
                </button>
                <button onClick={() => onPlay(movie)} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
                    <span className="material-symbols-outlined">smart_display</span>
                    <span className="font-medium text-sm">Watch</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
                    <span className="material-symbols-outlined">share</span>
                    <span className="font-medium text-sm">Share</span>
                </button>
            </div>

            {/* Footer Content: Cast & Reviews */}
            <div className="bg-[#1a1a1a] p-4 space-y-4">
                {/* Cast */}
                {cast.length > 0 && (
                    <div className="overflow-x-auto pb-2 scrollbar-hide">
                        <div className="flex gap-3">
                            {cast.map(actor => (
                                <div key={actor.id} className="flex flex-col items-center flex-shrink-0 w-16 gap-1">
                                    <img 
                                        src={getImageUrl(actor.profile_path, 'w500')} 
                                        className="h-12 w-12 rounded-full object-cover border border-white/10" 
                                        alt={actor.name} 
                                    />
                                    <span className="text-[10px] text-center text-gray-400 leading-tight line-clamp-2">{actor.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Single Featured Review */}
                {review && (
                    <div className="bg-[#252525] rounded-lg p-3 text-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-white text-xs">{review.author}</span>
                            <span className="text-[10px] text-gray-500">wrote a review</span>
                        </div>
                        <p className="text-gray-300 line-clamp-3 italic">"{review.content.replace(/[*_#]/g, '')}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};