export interface Cast {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
}

export interface Crew {
    id: number;
    job: string;
    name: string;
}

export interface Review {
    id: string;
    author: string;
    content: string;
    created_at: string;
}

export interface Video {
    id: string;
    key: string;
    name: string;
    site: string;
    type: string;
}

export interface Movie {
    id: number;
    title: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date: string;
    vote_average: number;
    overview: string;
    genre_ids?: number[];
    // Detailed fields (optional as they are fetched later)
    credits?: {
        cast: Cast[];
        crew: Crew[];
    };
    reviews?: {
        results: Review[];
    };
    videos?: {
        results: Video[];
    };
    genres?: { id: number; name: string }[];
    runtime?: number;
}

export interface MovieResponse {
    page: number;
    results: Movie[];
    total_pages: number;
    total_results: number;
}

export enum Category {
    POPULAR = 'popular',
    TOP_RATED = 'top_rated',
    UPCOMING = 'upcoming',
    NOW_PLAYING = 'now_playing',
    SAVED = 'saved' // New category for local favorites
}

export const CATEGORY_LABELS: Record<Category, string> = {
    [Category.POPULAR]: 'News Feed',
    [Category.TOP_RATED]: 'Top Rated',
    [Category.UPCOMING]: 'Coming Soon',
    [Category.NOW_PLAYING]: 'Now Playing',
    [Category.SAVED]: 'My List'
};

export const CATEGORY_ICONS: Record<Category, string> = {
    [Category.POPULAR]: 'feed',
    [Category.TOP_RATED]: 'hotel_class',
    [Category.UPCOMING]: 'upcoming',
    [Category.NOW_PLAYING]: 'play_circle',
    [Category.SAVED]: 'bookmark'
};