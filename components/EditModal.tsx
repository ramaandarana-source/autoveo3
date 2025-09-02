
import React, { useState, useEffect } from 'react';
import type { Website } from '../types';

interface EditModalProps {
  website: Website;
  onSave: (website: Website) => void;
  onClose: () => void;
}

const EditModal: React.FC<EditModalProps> = ({ website, onSave, onClose }) => {
  const [title, setTitle] = useState(website.title);
  const [description, setDescription] = useState(website.description);
  const [category, setCategory] = useState(website.category);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...website,
      title,
      description,
      category,
    });
  };
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <div className="flex justify-between items-center mb-6">
            <h2 id="edit-modal-title" className="text-xl font-semibold text-text-primary">Edit Situs Web</h2>
            <button type="button" onClick={onClose} className="text-text-secondary hover:text-text-primary" aria-label="Tutup">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="edit-url" className="block text-sm font-medium text-text-secondary mb-1">URL (hanya baca)</label>
              <input id="edit-url" type="text" value={website.url} readOnly className="w-full bg-foreground border border-border px-4 py-2 text-text-secondary cursor-not-allowed" />
            </div>
            <div>
              <label htmlFor="edit-title" className="block text-sm font-medium text-text-secondary mb-1">Judul</label>
              <input id="edit-title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full bg-background border border-border px-4 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label htmlFor="edit-description" className="block text-sm font-medium text-text-secondary mb-1">Deskripsi</label>
              <textarea id="edit-description" value={description} onChange={e => setDescription(e.target.value)} required rows={3} className="w-full bg-background border border-border px-4 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none resize-none"></textarea>
            </div>
            <div>
              <label htmlFor="edit-category" className="block text-sm font-medium text-text-secondary mb-1">Kategori</label>
              <input id="edit-category" type="text" value={category} onChange={e => setCategory(e.target.value)} required className="w-full bg-background border border-border px-4 py-2 text-text-primary focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
          </div>
          
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium bg-foreground text-text-primary border border-border hover:border-primary/50 transition-colors">
              Batal
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground border border-primary hover:opacity-90 transition-opacity">
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditModal;
