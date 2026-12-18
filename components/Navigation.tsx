import React from 'react';

interface NavigationProps {
  credits: number;
  onReset: () => void;
  onPricingClick: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ credits, onReset, onPricingClick }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg/80 backdrop-blur-md border-b border-border px-6 py-4">
      <div className="container flex justify-between items-center">
        <div 
          className="flex items-center space-x-2 cursor-pointer group"
          onClick={onReset}
        >
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
            <span className="text-bg font-bold text-xl">V</span>
          </div>
          <span className="text-xl font-display font-bold tracking-tight">VP Stager</span>
        </div>
       
        <div className="flex items-center space-x-6">
          <button 
            onClick={onPricingClick}
            className="hidden md:block btn btn--ghost text-sm font-medium"
          >
            Pricing
          </button>
          <div className="flex items-center bg-bg-elevated px-4 py-2 rounded-full border border-border">
            <svg className="w-4 h-4 text-primary mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-sm font-semibold">{credits} Credits</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-border to-bg-elevated border border-border shadow-sm overflow-hidden">
            <img src="https://picsum.photos/seed/user1/100/100" alt="Avatar" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </nav>
  );
};