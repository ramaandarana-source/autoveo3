
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Website } from '../types';
import AddWebsiteForm from './AddWebsiteForm';
import WebsiteCard from './WebsiteCard';
import EditModal from './EditModal';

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

const PangkalanView: React.FC = () => {
  const [websites, setWebsites] = useState<Website[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isLoaded, setIsLoaded] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState<Website | null>(null);

  useEffect(() => {
    try {
      const userWebsites: Website[] = JSON.parse(localStorage.getItem('user_websites') || '[]');
      setWebsites(userWebsites);
    } catch (error) {
      console.error("Gagal memuat data dari localStorage:", error);
      setWebsites([]);
    }
    setIsLoaded(true);
  }, []);

  const addWebsite = useCallback((website: Omit<Website, 'id' | 'isUserAdded'>) => {
    const newWebsite: Website = {
      ...website,
      id: Date.now(),
      isUserAdded: true,
    };

    setWebsites(prev => {
      const updatedWebsites = [...prev, newWebsite];
      localStorage.setItem('user_websites', JSON.stringify(updatedWebsites));
      return updatedWebsites;
    });
  }, []);

  const deleteWebsite = (id: number) => {
    setWebsites(prev => {
      const updatedWebsites = prev.filter(site => site.id !== id);
      localStorage.setItem('user_websites', JSON.stringify(updatedWebsites));
      return updatedWebsites;
    });
  };

  const handleUpdateWebsite = (updatedWebsite: Website) => {
    setWebsites(prev => {
      const updatedWebsites = prev.map(site => site.id === updatedWebsite.id ? updatedWebsite : site);
      localStorage.setItem('user_websites', JSON.stringify(updatedWebsites));
      return updatedWebsites;
    });
    setEditingWebsite(null);
  };

  const categories = useMemo(() => {
    const allCategories = websites.map(site => site.category);
    return ['Semua', ...Array.from(new Set(allCategories))];
  }, [websites]);

  const filteredWebsites = useMemo(() => {
    return websites.filter(site => {
      const matchesCategory = selectedCategory === 'Semua' || site.category === selectedCategory;
      const searchTermLower = searchTerm.toLowerCase();
      const matchesSearch = site.title.toLowerCase().includes(searchTermLower) || 
                            site.description.toLowerCase().includes(searchTermLower) ||
                            site.category.toLowerCase().includes(searchTermLower);
      return matchesCategory && matchesSearch;
    });
  }, [websites, searchTerm, selectedCategory]);

  if (!isLoaded) {
    return null; 
  }

  return (
    <>
      <div className="space-y-8">
        <AddWebsiteForm 
          onAddWebsite={addWebsite} 
          existingCategories={categories.filter(c => c !== 'Semua')} 
        />

        <div className="p-6 bg-foreground border border-border">
            <h2 className="text-xl font-semibold mb-4 text-text-primary flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Pencarian & Filter
            </h2>
            <input
              id="search-input"
              type="text"
              placeholder="Cari berdasarkan judul, deskripsi..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-background border border-border px-4 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none placeholder-text-secondary mb-4"
              aria-label="Cari situs"
            />
            <h3 className="text-lg font-semibold text-text-secondary mb-4">Kategori</h3>
            <div className="flex flex-wrap gap-3">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 text-sm font-medium transition-all duration-200 flex items-center gap-2 border ${
                            selectedCategory === category
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-foreground text-text-primary border-border hover:border-primary/50'
                        }`}
                    >
                        {getCategoryIcon(category)}
                        {category}
                    </button>
                ))}
            </div>
        </div>
        
        {filteredWebsites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredWebsites.map((website, index) => (
              <div key={website.id} className="animate-[fadeInUp_0.5s_ease-in-out]" style={{ animationDelay: `${index * 100}ms`}}>
                <WebsiteCard website={website} onDelete={deleteWebsite} onEdit={setEditingWebsite} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-6 bg-foreground border border-border flex flex-col items-center justify-center h-full animate-[fadeIn_0.5s_ease-in-out]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-text-secondary mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              <h3 className="text-xl font-semibold text-text-primary">Belum ada situs web.</h3>
              <p className="text-text-secondary mt-2">Gunakan formulir di atas untuk memulai.</p>
          </div>
        )}
      </div>
      {editingWebsite && (
        <EditModal 
            website={editingWebsite} 
            onSave={handleUpdateWebsite} 
            onClose={() => setEditingWebsite(null)} 
        />
      )}
    </>
  );
};

export default PangkalanView;
