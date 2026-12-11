import React from 'react';
import { motion } from 'framer-motion';
import { FaPlaneDeparture } from 'react-icons/fa6';

/**
 * Modern circular airplane loader with glowing orbit trail.
 * @param {'sm' | 'md' | 'lg'} size - 'sm' (for buttons), 'md', 'lg'
 * @param {string} text - optional loading label
 * @param {string} className - extra container classes
 * @param {boolean} light - white theme for dark/gradient buttons
 */
export default function PlaneLoader({ 
  size = 'md', 
  text = '', 
  className = '', 
  light = false 
}) {
  // Dimensions based on size
  const configs = {
    sm: {
      dimension: 'w-5 h-5',
      iconSize: 'text-[10px]',
      strokeWidth: 'border-2',
      radius: '10px',
    },
    md: {
      dimension: 'w-10 h-10',
      iconSize: 'text-sm',
      strokeWidth: 'border-2 sm:border-[2.5px]',
      radius: '20px',
    },
    lg: {
      dimension: 'w-16 h-16',
      iconSize: 'text-xl',
      strokeWidth: 'border-[3px]',
      radius: '32px',
    },
  };

  const config = configs[size] || configs.md;

  const trackColor = light 
    ? 'border-white/20' 
    : 'border-sky-100 dark:border-sky-900/40';

  const arcColor = light 
    ? 'border-t-white border-r-white/80' 
    : 'border-t-sky-600 border-r-sky-500';

  const planeColor = light 
    ? 'text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]' 
    : 'text-sky-600 drop-shadow-[0_0_6px_rgba(2,132,199,0.5)]';

  return (
    <div className={`inline-flex items-center justify-center gap-2.5 ${className}`}>
      <div className={`relative ${config.dimension} flex items-center justify-center`}>
        
        {/* Subtle static circular orbit track */}
        <div 
          className={`absolute inset-0 rounded-full ${config.strokeWidth} ${trackColor}`} 
        />

        {/* Orbiting glowing arc */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1.2,
            ease: 'linear',
          }}
          className={`absolute inset-0 rounded-full ${config.strokeWidth} border-transparent ${arcColor}`}
        />

        {/* Aeroplane flying smoothly around the circular path */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1.6,
            ease: 'linear',
          }}
          className="absolute inset-0 flex items-start justify-center"
        >
          <div className="-mt-1 sm:-mt-1.5 transform rotate-45">
            <FaPlaneDeparture className={`${config.iconSize} ${planeColor}`} />
          </div>
        </motion.div>

        {/* Soft pulse center glow for md and lg */}
        {size !== 'sm' && (
          <motion.div
            animate={{ scale: [0.8, 1.15, 0.8], opacity: [0.4, 0.8, 0.4] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
              light ? 'bg-white' : 'bg-sky-500'
            }`}
          />
        )}
      </div>

      {text && (
        <span className={`text-xs sm:text-sm font-semibold tracking-wide ${
          light ? 'text-white' : 'text-slate-700'
        }`}>
          {text}
        </span>
      )}
    </div>
  );
}
