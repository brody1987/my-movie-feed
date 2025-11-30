import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { MovieFeedItem } from './components/MovieFeedItem'; // New component
import { VideoPlayer } from './components/VideoPlayer'; // New component
import { fetchMovies, searchMovies } from './services/tmdbService';
import { Movie, Category } from './types';

// Debounce helper
const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
};

const App: React.FC = () => {
    // --- State ---
    const [movies, setMovies] = useState<Movie[]>([]);
    const [savedMovies, setSavedMovies] = useState<Movie[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    
    // View State
    const [currentPlayerMovie, setCurrentPlayerMovie] = useState<Movie | null>(null);
    
    // Filters & UI
    const [activeCategory, setActiveCategory] = useState<Category>(Category.POPULAR);
    const [searchQuery, setSearchQuery] = useState('');
    // Initialize sidebar state based on screen width (closed on mobile, open on desktop)
    const [isSidebarOpen, setIsSidebarOpen] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 768 : true);

    const debouncedSearch = useDebounce(searchQuery, 500);
    const loaderRef = useRef<HTMLDivElement>(null);

    // --- Persistence (Saved Movies) ---
    useEffect(() => {
        const saved = localStorage.getItem('savedMovies');
        if (saved) {
            try {
                setSavedMovies(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse saved movies", e);
            }
        }
    }, []);

    const toggleSaveMovie = (movie: Movie) => {
        setSavedMovies(prev => {
            const exists = prev.some(m => m.id === movie.id);
            let newSaved;
            if (exists) {
                newSaved = prev.filter(m => m.id !== movie.id);
            } else {
                newSaved = [movie, ...prev];
            }
            localStorage.setItem('savedMovies', JSON.stringify(newSaved));
            return newSaved;
        });
    };

    // --- Data Fetching Logic ---
    useEffect(() => {
        setPage(1);
        setHasMore(true);
        setMovies([]);
        
        const initLoad = async () => {
            setLoading(true);
            try {
                let data;
                
                // 1. Search Mode
                if (debouncedSearch.trim()) {
                    data = await searchMovies(debouncedSearch, 1);
                    setMovies(data.results);
                    setHasMore(data.page < data.total_pages);
                    setPage(2);
                } 
                // 2. Saved Mode (Local)
                else if (activeCategory === Category.SAVED) {
                    setMovies(savedMovies);
                    setHasMore(false); // No pagination for local list
                } 
                // 3. Category Mode (API)
                else {
                    data = await fetchMovies(activeCategory, 1);
                    setMovies(data.results);
                    setHasMore(data.page < data.total_pages);
                    setPage(2);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        initLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeCategory, debouncedSearch, savedMovies.length]); 
    // Dependency on savedMovies.length ensures "My List" view updates when items are removed

    // Infinite Scroll
    const fetchMore = async (nextPage: number) => {
        if (loading || activeCategory === Category.SAVED) return;
        setLoading(true);
        try {
             let data;
            if (debouncedSearch.trim()) {
                data = await searchMovies(debouncedSearch, nextPage);
            } else {
                data = await fetchMovies(activeCategory, nextPage);
            }
            setMovies(prev => [...prev, ...data.results]);
            setHasMore(data.page < data.total_pages);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && hasMore && !loading && activeCategory !== Category.SAVED) {
                    setPage(prev => {
                        const nextPage = prev + 1;
                        fetchMore(nextPage);
                        return nextPage;
                    });
                }
            },
            { threshold: 0.5 }
        );

        if (loaderRef.current) {
            observer.observe(loaderRef.current);
        }

        return () => {
            if (loaderRef.current) observer.unobserve(loaderRef.current);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasMore, loading, activeCategory]);


    // --- Handlers ---
    const handleCategoryChange = (category: Category) => {
        if (category === activeCategory && !searchQuery) return;
        setSearchQuery('');
        setActiveCategory(category);
        const mainContent = document.getElementById('main-content');
        if (mainContent) mainContent.scrollTop = 0;
    };

    return (
        <div className="flex flex-col md:flex-row h-screen w-full overflow-hidden bg-background-dark text-[#EAEAEA]">
            
            {/* Player View Overlay */}
            {currentPlayerMovie && (
                <VideoPlayer 
                    movie={currentPlayerMovie} 
                    onClose={() => setCurrentPlayerMovie(null)} 
                />
            )}

            {/* Left Sidebar */}
            <Sidebar 
                activeCategory={activeCategory} 
                onSelectCategory={handleCategoryChange}
                isOpen={isSidebarOpen}
                toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            />

            {/* Main Content Area */}
            <div id="main-content" className="flex flex-col flex-1 h-screen overflow-y-auto scroll-smooth relative bg-[#121212]">
                
                <Header 
                    searchQuery={searchQuery} 
                    setSearchQuery={setSearchQuery} 
                />

                <main className="flex-1 p-4 md:p-8 flex flex-col items-center">
                    {/* Page Title */}
                    <div className="w-full max-w-2xl mb-6">
                        <h2 className="text-2xl font-bold text-white tracking-tight">
                            {searchQuery ? `Results for "${searchQuery}"` : 
                             (activeCategory === Category.POPULAR ? 'Your Feed' : 
                             activeCategory === Category.SAVED ? 'My Watchlist' :
                             activeCategory.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()))}
                        </h2>
                    </div>

                    {/* Movie Feed List */}
                    <div className="w-full max-w-2xl flex flex-col items-center">
                        {movies.length > 0 ? (
                            movies.map((movie, index) => (
                                <MovieFeedItem 
                                    key={`${movie.id}-${index}`} 
                                    movie={movie} 
                                    isSaved={savedMovies.some(m => m.id === movie.id)}
                                    onToggleSave={toggleSaveMovie}
                                    onPlay={setCurrentPlayerMovie}
                                />
                            ))
                        ) : (
                            !loading && (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-500 text-center">
                                    <span className="material-symbols-outlined text-6xl mb-4">move_selection_left</span>
                                    <p className="text-xl font-medium">
                                        {activeCategory === Category.SAVED 
                                            ? "Your list is empty. Save movies from the feed!" 
                                            : "No movies found."}
                                    </p>
                                </div>
                            )
                        )}
                    </div>

                    {/* Loading Indicator */}
                    <div ref={loaderRef} className="w-full py-8 flex items-center justify-center min-h-[100px]">
                        {loading && (
                            <div className="flex flex-col items-center gap-2">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                <span className="text-sm text-gray-500">Fetching updates...</span>
                            </div>
                        )}
                        {!hasMore && movies.length > 0 && activeCategory !== Category.SAVED && (
                            <div className="flex items-center gap-2 text-gray-600">
                                <span className="material-symbols-outlined text-xl">check_circle</span>
                                <span className="text-sm">You're all caught up</span>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;