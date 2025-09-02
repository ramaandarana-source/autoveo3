
import React from 'react';
import type { Website } from '../types';

interface WebsiteCardProps {
  website: Website;
  onDelete: (id: number) => void;
  onEdit: (website: Website) => void;
}

const getCategoryIcon = (category: string) => {
    const catLower = category.toLowerCase();
    if (catLower.includes('berita') || catLower.includes('news')) return '📰';
    if (catLower.includes('sosial') || catLower.includes('social')) return '💬';
    if (catLower.includes('belanja') || catLower.includes('commerce')) return '🛒';
    if (catLower.includes('teknologi') || catLower.includes('tech')) return '💻';
    if (catLower.includes('hiburan') || catLower.includes('entertainment')) return '🎬';
    if (catLower.includes('edukasi') || catLower.includes('education')) return '📚';
    if (catLower.includes('game')) return '🎮';
    if (catLower.includes('desain') || catLower.includes('design')) return '🎨';
    return '🔗';
};

const Favicon: React.FC<{ url: string }> = ({ url }) => {
    const [error, setError] = React.useState(false);
    
    // Check for valid URL to prevent crash on new URL()
    let faviconUrl = '';
    try {
        faviconUrl = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`;
    } catch (e) {
        // If URL is invalid, trigger error state immediately
        if (!error) setError(true);
    }

    if (error || !faviconUrl) {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
        );
    }
    
    return (
        <img
            src={faviconUrl}
            alt="logo"
            className="h-5 w-5 object-contain"
            onError={() => setError(true)}
            width="20"
            height="20"
        />
    );
};


const WebsiteCard: React.FC<WebsiteCardProps> = ({ website, onDelete, onEdit }) => {
  return (
    <div className="bg-foreground border border-border p-6 flex flex-col justify-between transition-all duration-300 group h-full hover:border-primary/50">
      <div className="flex-grow">
        <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-medium text-primary border border-primary/30 px-3 py-1 flex items-center gap-2">
              {getCategoryIcon(website.category)}
              {website.category}
            </span>
            {website.isUserAdded && (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onEdit(website)}
                        className="text-text-secondary hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                        title="Edit Situs Web"
                        aria-label={`Edit ${website.title}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" />
                        </svg>
                    </button>
                    <button
                    onClick={() => onDelete(website.id)}
                    className="text-text-secondary hover:text-danger transition-colors opacity-0 group-hover:opacity-100"
                    title="Hapus Situs Web Ini"
                    aria-label={`Hapus ${website.title}`}
                    >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    </button>
                </div>
            )}
        </div>
        <div className="flex items-start gap-3 mb-2">
            <div className="pt-1 flex-shrink-0">
                <Favicon url={website.url} />
            </div>
            <h3 className="flex-1 text-lg font-semibold text-text-primary break-words">{website.title}</h3>
        </div>

        <p className="text-text-secondary text-sm mb-4 min-h-[40px]">{website.description}</p>
      </div>
      <a
        href={website.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-background border border-border text-text-secondary font-semibold py-2 px-4 hover:border-primary hover:text-primary transition-colors duration-200"
      >
        Kunjungi Situs
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>
    </div>
  );
};

export default WebsiteCard;
