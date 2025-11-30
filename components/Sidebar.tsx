import React from 'react';
import { Category, CATEGORY_LABELS, CATEGORY_ICONS } from '../types';

interface SidebarProps {
    activeCategory: Category;
    onSelectCategory: (category: Category) => void;
    isOpen: boolean;
    toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
    activeCategory, 
    onSelectCategory, 
    isOpen,
    toggleSidebar
}) => {
    const navItems = Object.values(Category);

    return (
        <aside 
            className={`
                flex flex-col items-center justify-between bg-sidebar text-gray-400 
                py-6 shrink-0 transition-all duration-300 ease-in-out border-r border-white/5
                ${isOpen ? 'w-64 px-4' : 'w-20 px-2'}
            `}
        >
            <div className="flex flex-col gap-10 w-full">
                {/* Logo Area */}
                <div className={`flex items-center ${isOpen ? 'justify-start px-2 gap-3' : 'justify-center'}`}>
                    <a href="#" className="text-primary shrink-0 transition-transform hover:scale-110" title="MovieStream">
                        <svg className="h-8 w-8" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                            <path d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z" fill="currentColor"></path>
                        </svg>
                    </a>
                    {isOpen && (
                        <span className="text-xl font-bold text-white tracking-wide whitespace-nowrap overflow-hidden">
                            MovieFeed
                        </span>
                    )}
                </div>

                {/* Navigation Links */}
                <nav className="flex flex-col gap-2 w-full">
                    {/* Home Static Link (resets to Popular) */}
                    <button
                        onClick={() => onSelectCategory(Category.POPULAR)}
                        className={`
                            group flex items-center p-3 rounded-lg transition-all duration-200
                            ${activeCategory === Category.POPULAR 
                                ? 'bg-primary/20 text-primary' 
                                : 'hover:bg-white/10 hover:text-gray-200'}
                            ${isOpen ? 'justify-start gap-4' : 'justify-center'}
                        `}
                        title="Home"
                    >
                        <span className={`material-symbols-outlined ${activeCategory === Category.POPULAR ? 'icon-filled' : ''}`}>home</span>
                        {isOpen && <span className="font-medium whitespace-nowrap">Home</span>}
                    </button>

                    <div className="h-px bg-white/10 w-full my-2"></div>

                    {navItems.map((category) => (
                        <button
                            key={category}
                            onClick={() => onSelectCategory(category)}
                            className={`
                                group flex items-center p-3 rounded-lg transition-all duration-200
                                ${activeCategory === category 
                                    ? 'bg-primary/20 text-primary' 
                                    : 'hover:bg-white/10 hover:text-gray-200'}
                                ${isOpen ? 'justify-start gap-4' : 'justify-center'}
                            `}
                            title={CATEGORY_LABELS[category]}
                        >
                            <span className={`material-symbols-outlined ${activeCategory === category ? 'icon-filled' : ''}`}>
                                {CATEGORY_ICONS[category]}
                            </span>
                            {isOpen && <span className="font-medium whitespace-nowrap">{CATEGORY_LABELS[category]}</span>}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col items-center gap-4 w-full mb-4">
                <button 
                    className={`
                        group flex items-center p-3 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors w-full
                        ${isOpen ? 'justify-start gap-4' : 'justify-center'}
                    `} 
                    title="Settings"
                >
                    <span className="material-symbols-outlined">settings</span>
                    {isOpen && <span className="font-medium">Settings</span>}
                </button>
                
                <button 
                    onClick={toggleSidebar}
                    className={`
                        flex items-center p-3 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-all w-full
                        ${isOpen ? 'justify-start gap-4' : 'justify-center'}
                    `}
                    title={isOpen ? "Collapse Menu" : "Expand Menu"}
                >
                    <span className="material-symbols-outlined">
                        {isOpen ? 'menu_open' : 'menu'}
                    </span>
                    {isOpen && <span className="font-medium">Collapse</span>}
                </button>
            </div>
        </aside>
    );
};