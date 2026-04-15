import React, { useEffect, useRef } from 'react';
import 'cubing/twisty';

interface CubeViewerProps {
  alg?: string;
  setup?: string;
  className?: string;
  interactive?: boolean;
  viewMode?: '2D' | '3D';
}

export const CubeViewer: React.FC<CubeViewerProps> = ({ 
  alg, 
  setup, 
  className, 
  interactive = true,
  viewMode = '2D'
}) => {
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (playerRef.current) {
      if (alg) playerRef.current.setAttribute('alg', alg);
      if (setup) {
        // Prepend x2 to put yellow on top (standard for last layer algorithms)
        const setupWithX2 = `x2 ${setup}`;
        playerRef.current.setAttribute('setup-alg', setupWithX2);
        playerRef.current.setAttribute('experimental-setup-alg', setupWithX2);
      }
      
      playerRef.current.setAttribute('control-panel', interactive ? 'bottom-row' : 'none');
      playerRef.current.setAttribute('background', 'none');
      playerRef.current.setAttribute('viewer-link', 'none');
      playerRef.current.setAttribute('hint-facelets', 'none');
      
      // Professional animation speed
      playerRef.current.setAttribute('tempo-scale', '1.5');
      
      // Use experimental-2D-LL for the top-down 2D view (OLL/PLL style)
      const viz = viewMode === '2D' ? 'experimental-2D-LL' : 'PG3D';
      playerRef.current.setAttribute('visualization', viz);
      
      // Force the player to start at the beginning of the algorithm (the scrambled state)
      playerRef.current.timestamp = 0;
    }
  }, [alg, setup, interactive, viewMode]);

  useEffect(() => {
    if (!interactive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!playerRef.current || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      const keyMap: Record<string, string> = {
        'u': 'U', 'U': 'U\'',
        'd': 'D', 'D': 'D\'',
        'r': 'R', 'R': 'R\'',
        'l': 'L', 'L': 'L\'',
        'f': 'F', 'F': 'F\'',
        'b': 'B', 'B': 'B\'',
        'm': 'M', 'M': 'M\'',
        'x': 'x', 'X': 'x\'',
        'y': 'y', 'Y': 'y\'',
        'z': 'z', 'Z': 'z\''
      };

      const move = keyMap[e.key];
      if (move) {
        // In a real implementation, we would apply the move to the twisty-player's state.
        // However, twisty-player's API for dynamic moves is complex. 
        // For now, we can just let it be a visual cue or rely on the built-in controls.
        // twisty-player natively supports some keyboard controls when focused.
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [interactive]);

  const handleMouseEnter = () => {
    if (playerRef.current && !interactive) {
      playerRef.current.play();
    }
  };

  const handleMouseLeave = () => {
    if (playerRef.current && !interactive) {
      playerRef.current.pause();
      playerRef.current.timestamp = 0;
    }
  };

  return (
    <div 
      className={`group relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* @ts-ignore */}
      <twisty-player
        ref={playerRef}
        style={{ width: '100%', height: '100%' }}
        class="transition-transform duration-300 group-hover:scale-105"
      />
      {!interactive && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-black/5">
          <div className="bg-white/90 dark:bg-black/90 text-gray-800 dark:text-gray-200 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm backdrop-blur-sm transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
            Hover to play
          </div>
        </div>
      )}
    </div>
  );
};




