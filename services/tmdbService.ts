import { MovieResponse, Category, Movie } from '../types';

const API_KEY = '20cd48aa06712c8b2c2524811afb6223';
const BASE_URL = 'https://api.themoviedb.org/3';

// Helper to construct image URLs
export const getImageUrl = (path: string | null, size: 'w500' | 'original' = 'w500') => {
    if (!path) return 'https://via.placeholder.com/500x750?text=No+Image'; 
    return `https://image.tmdb.org/t/p/${size}${path}`;
};

export const fetchMovies = async (
    category: Category, 
    page: number = 1
): Promise<MovieResponse> => {
    // If category is SAVED, we don't fetch from API here (handled in App.tsx locally)
    if (category === Category.SAVED) {
        return { page: 1, results: [], total_pages: 1, total_results: 0 };
    }

    try {
        const response = await fetch(
            `${BASE_URL}/movie/${category}?api_key=${API_KEY}&language=en-US&page=${page}`
        );
        if (!response.ok) throw new Error('Failed to fetch movies');
        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
};

export const searchMovies = async (
    query: string,
    page: number = 1
): Promise<MovieResponse> => {
    try {
        const response = await fetch(
            `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=${page}&include_adult=false`
        );
        if (!response.ok) throw new Error('Failed to search movies');
        return await response.json();
    } catch (error) {
        console.error("Search API Error:", error);
        throw error;
    }
};

export const fetchMovieDetails = async (id: number): Promise<Movie> => {
    try {
        // Fetch details + credits + reviews + videos in one go
        const response = await fetch(
            `${BASE_URL}/movie/${id}?api_key=${API_KEY}&append_to_response=credits,reviews,videos,similar`
        );
        if (!response.ok) throw new Error('Failed to fetch movie details');
        return await response.json();
    } catch (error) {
        console.error("Detail API Error:", error);
        throw error;
    }
};