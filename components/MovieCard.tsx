import React from 'react';
import { Movie } from '../types';
import { getImageUrl } from '../services/tmdbService';

interface MovieCardProps {
    movie: Movie;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
    
    return (
        <div className="group relative flex flex-col rounded-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:z-10 shadow-lg hover:shadow-primary/30 cursor-pointer bg-[#2a2a2a]">
            <div 
                className="bg-cover bg-center flex flex-col justify-end p-4 aspect-[2/3] relative"
                style={{ 
                    backgroundImage: `url('${getImageUrl(movie.poster_path)}')`,
                }}
            >
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

                {/* Content */}
                <div className="relative z-10">
                    <h3 className="text-white text-base font-bold leading-tight line-clamp-2 drop-shadow-md">
                        {movie.title}
                    </h3>
                    <div className="flex items-center justify-between mt-1">
                        <p className="text-gray-400 text-sm font-medium">{year}</p>
                        <div className="flex items-center gap-1 text-yellow-500">
                            <span className="material-symbols-outlined text-[14px] icon-filled">star</span>
                            <span className="text-xs font-bold text-gray-200">{movie.vote_average.toFixed(1)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};