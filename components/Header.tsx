import React from 'react';

interface HeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ searchQuery, setSearchQuery }) => {
    return (
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 whitespace-nowrap bg-background-dark/80 backdrop-blur-md border-b border-white/5 px-4 md:px-8 py-4">
            {/* Search Bar */}
            <div className="flex-1 max-w-xl">
                <label className="relative text-gray-400 focus-within:text-primary transition-colors block group">
                    <span className="material-symbols-outlined absolute top-1/2 left-4 -translate-y-1/2 text-xl pointer-events-none group-focus-within:text-primary">
                        search
                    </span>
                    <input 
                        className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-white placeholder:text-gray-500 bg-[#2a2a2a] border border-transparent focus:border-primary/50 focus:ring-1 focus:ring-primary focus:bg-[#333] h-12 pl-12 pr-4 text-base font-normal transition-all duration-200" 
                        placeholder="Search for movies..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </label>
            </div>

            {/* Right Side Icons */}
            <div className="flex items-center gap-3 md:gap-4">
                <button className="flex items-center justify-center rounded-full h-11 w-11 bg-[#2a2a2a] hover:bg-white/10 text-gray-400 hover:text-white transition-all relative">
                    <span className="material-symbols-outlined text-xl">notifications</span>
                    <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full border border-[#2a2a2a]"></span>
                </button>
                
                <div 
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-11 ring-2 ring-transparent hover:ring-primary/50 transition-all cursor-pointer" 
                    title="User Profile"
                    style={{ backgroundImage: "url('https://picsum.photos/200')" }}
                ></div>
            </div>
        </header>
    );
};