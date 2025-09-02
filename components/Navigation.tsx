
import React from 'react';

interface NavigationProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-3 transition-all duration-200 border-b-2 ${
            isActive
                ? 'text-primary border-primary'
                : 'text-text-secondary border-transparent hover:text-text-primary'
        }`}
        aria-current={isActive ? 'page' : undefined}
    >
        {icon}
        <span className="font-semibold text-sm">{label}</span>
    </button>
);


const Navigation: React.FC<NavigationProps> = ({ activeView, setActiveView }) => {
  return (
      <nav className="flex items-center gap-2">
        <NavItem
          label="Pangkalan Situs"
          isActive={activeView === 'pangkalan'}
          onClick={() => setActiveView('pangkalan')}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3h2m-4 3h2m-4 3h2m-4 3h2" /></svg>
          }
        />
        <NavItem
          label="Generator Video"
          isActive={activeView === 'video'}
          onClick={() => setActiveView('video')}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
          }
        />
      </nav>
  );
};

export default Navigation;
