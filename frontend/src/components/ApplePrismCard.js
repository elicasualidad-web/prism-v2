import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

// Apple-style Prism Card - minimal, refined
export default function ApplePrismCard({ match, onClick, compact = false }) {
  const navigate = useNavigate();
  const { dark } = useTheme();
  
  if (!match) return null;
  
  const { user_id, display_name, picture, city, bio, match_info = {} } = match;
  const { match_type = 'Curious Together', chemistry_label = 'Good Match', match_color = '#F6E6A8' } = match_info;
  
  const handleClick = () => {
    if (onClick) onClick();
    else navigate(`/match/${user_id}`);
  };

  if (compact) {
    return (
      <div 
        onClick={handleClick}
        className={`group flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
          dark 
            ? 'bg-[#1C1C1E] hover:bg-[#2C2C2E]' 
            : 'bg-white hover:shadow-lg'
        }`}
      >
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className={`w-14 h-14 rounded-full overflow-hidden ${dark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            {picture ? (
              <img src={picture} alt={display_name} className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center text-lg font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                {display_name?.charAt(0)}
              </div>
            )}
          </div>
          {/* Status dot */}
          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#34C759] rounded-full border-2 border-white" />
        </div>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className={`text-[17px] font-semibold truncate ${dark ? 'text-white' : 'text-[#1D1D1F]'}`}>
            {display_name}
          </h3>
          <p className={`text-[13px] truncate ${dark ? 'text-gray-400' : 'text-[#6E6E73]'}`}>
            {city || 'No location'}
          </p>
        </div>
        
        {/* Match indicator */}
        <div className="shrink-0 text-right">
          <div 
            className="w-2 h-2 rounded-full mb-1 ml-auto"
            style={{ backgroundColor: match_color }}
          />
          <span className={`text-[11px] font-medium ${dark ? 'text-gray-400' : 'text-[#8E8E93]'}`}>
            {chemistry_label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={handleClick}
      className={`group relative overflow-hidden rounded-3xl cursor-pointer transition-all duration-500 ${
        dark 
          ? 'bg-[#1C1C1E] hover:bg-[#2C2C2E]' 
          : 'bg-white hover:shadow-2xl'
      }`}
    >
      {/* Gradient accent */}
      <div 
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: match_color }}
      />
      
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar */}
          <div className={`w-16 h-16 rounded-2xl overflow-hidden ${dark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            {picture ? (
              <img src={picture} alt={display_name} className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center text-2xl font-semibold ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                {display_name?.charAt(0)}
              </div>
            )}
          </div>
          
          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className={`text-[20px] font-semibold mb-1 ${dark ? 'text-white' : 'text-[#1D1D1F]'}`}>
              {display_name}
            </h3>
            <p className={`text-[15px] mb-1 ${dark ? 'text-gray-400' : 'text-[#6E6E73]'}`}>
              {city || 'No location'}
            </p>
            <div className="flex items-center gap-2">
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: match_color }}
              />
              <span className={`text-[13px] font-medium ${dark ? 'text-gray-300' : 'text-[#1D1D1F]'}`}>
                {match_type}
              </span>
            </div>
          </div>
        </div>
        
        {/* Bio */}
        {bio && (
          <p className={`text-[15px] leading-relaxed line-clamp-2 mb-4 ${dark ? 'text-gray-300' : 'text-[#3A3A3C]'}`}>
            {bio}
          </p>
        )}
        
        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
          <span className={`text-[13px] font-medium ${dark ? 'text-gray-400' : 'text-[#8E8E93]'}`}>
            {chemistry_label}
          </span>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
            dark ? 'bg-white/10 group-hover:bg-white/20' : 'bg-gray-100 group-hover:bg-gray-200'
          }`}>
            <svg className={`w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 ${dark ? 'text-white' : 'text-[#1D1D1F]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
