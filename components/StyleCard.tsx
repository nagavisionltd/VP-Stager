
import React from 'react';
import { StagingStyle } from '../types';

interface StyleCardProps {
  style: StagingStyle;
  isSelected: boolean;
  onSelect: (style: StagingStyle) => void;
}

export const StyleCard: React.FC<StyleCardProps> = ({ style, isSelected, onSelect }) => {
  return (
    <div 
      onClick={() => onSelect(style)}
      className={`relative group cursor-pointer rounded-xl md:rounded-2xl overflow-hidden border-2 transition-all duration-300 min-w-0 active:scale-[.98] ${
        isSelected 
        ? 'border-black shadow-xl scale-[1.02]' 
        : 'border-transparent hover:border-gray-200 shadow-md hover:shadow-lg'
      }`}
    >
      <div className="aspect-[5/4] md:aspect-[4/3] overflow-hidden">
        <img 
          src={style.thumbnail} 
          alt={style.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <div className="p-3 md:p-4 bg-white">
        <h3 className="font-bold text-gray-900 mb-1 text-sm md:text-base leading-tight">{style.name}</h3>
        <p className="text-[11px] md:text-xs text-gray-500 leading-snug md:leading-relaxed line-clamp-2">{style.description}</p>
      </div>
      {isSelected && (
        <div className="absolute top-3 right-3 bg-black text-white p-1 rounded-full">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </div>
  );
};
