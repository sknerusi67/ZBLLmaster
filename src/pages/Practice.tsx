import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Square, RotateCcw, Settings2, Layers, Circle, GraduationCap, Star, Clock, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import zbllData from '../data/zbll.json';
import { CubeViewer } from '../components/CubeViewer';

export default function Practice() {
  const { progress, favorites, favoriteAlgs, settings, setFavoriteAlg, history, addSolve, clearHistory, updateSettings } = useStore();
  const [selectedSets, setSelectedSets] = useState<string[]>(['T', 'U', 'L', 'Pi', 'S', 'AS', 'H']);
  const [filterMode, setFilterMode] = useState<'all' | 'learning' | 'learned' | 'favorites'>('all');
  const [currentCase, setCurrentCase] = useState<any>(null);
  
  // Timer state
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [showAlg, setShowAlg] = useState(false);

  const calculateAoN = (solves: typeof history, n: number) => {
    if (solves.length < n) return null;
    const recent = solves.slice(-n).map(s => s.time).sort((a, b) => a - b);
    // Remove best and worst
    const trimmed = recent.slice(1, -1);
    const sum = trimmed.reduce((a, b) => a + b, 0);
    return sum / trimmed.length;
  };

  const ao5 = calculateAoN(history, 5);
  const ao12 = calculateAoN(history, 12);

  const getAvailableCases = useCallback(() => {
    return zbllData.filter(c => {
      if (!selectedSets.includes(c.setName)) return false;
      
      if (filterMode === 'favorites' && !favorites[c.caseName]) return false;
      if (filterMode === 'learning' && progress[c.caseName] !== 'learning') return false;
      if (filterMode === 'learned' && progress[c.caseName] !== 'learned') return false;
      
      return true;
    });
  }, [selectedSets, filterMode, favorites, progress]);

  const nextScramble = useCallback(() => {
    let available = getAvailableCases();
    if (available.length === 0) {
      setCurrentCase(null);
      return;
    }

    // Prevent back-to-back same case if possible
    if (available.length > 1 && currentCase) {
      available = available.filter(c => c.caseName !== currentCase.caseName);
    }

    let selectedCase;

    if (settings.practiceMode === 'random') {
      selectedCase = available[Math.floor(Math.random() * available.length)];
    } else if (settings.practiceMode === 'srs') {
      const now = Date.now();
      const srsCases = available.map(c => {
        const srsData = useStore.getState().srs[c.caseName] || { nextReviewDate: 0 };
        return { ...c, nextReviewDate: srsData.nextReviewDate };
      });
      srsCases.sort((a, b) => a.nextReviewDate - b.nextReviewDate);
      
      // Pick from the top 3 most due cases
      const dueCases = srsCases.filter(c => c.nextReviewDate <= now);
      const pool = dueCases.length > 0 ? dueCases : srsCases;
      const topN = pool.slice(0, Math.min(3, pool.length));
      selectedCase = topN[Math.floor(Math.random() * topN.length)];
    } else {
      const casesWithMetrics = available.map(c => {
        const alg = favoriteAlgs[c.caseName] || c.algs[0];
        const moveCount = alg.split(' ').filter((m: string) => m.trim().length > 0).length;
        
        const caseHistory = history.filter(h => h.caseName === c.caseName);
        const avgTime = caseHistory.length > 0 
          ? caseHistory.reduce((sum, h) => sum + h.time, 0) / caseHistory.length 
          : null;

        return { ...c, moveCount, avgTime };
      });

      if (settings.practiceMode === 'longest') {
        casesWithMetrics.sort((a, b) => b.moveCount - a.moveCount);
      } else if (settings.practiceMode === 'shortest') {
        casesWithMetrics.sort((a, b) => a.moveCount - b.moveCount);
      } else if (settings.practiceMode === 'slowest') {
        casesWithMetrics.sort((a, b) => {
          if (a.avgTime === null && b.avgTime === null) return 0;
          if (a.avgTime === null) return -1; // Prioritize untested
          if (b.avgTime === null) return 1;
          return b.avgTime - a.avgTime;
        });
      } else if (settings.practiceMode === 'fastest') {
        casesWithMetrics.sort((a, b) => {
          if (a.avgTime === null && b.avgTime === null) return 0;
          if (a.avgTime === null) return 1; // Deprioritize untested
          if (b.avgTime === null) return -1;
          return a.avgTime - b.avgTime;
        });
      }

      // Take top 3 to add slight randomness and avoid exact same sequence
      const topN = casesWithMetrics.slice(0, Math.min(3, casesWithMetrics.length));
      selectedCase = topN[Math.floor(Math.random() * topN.length)];
    }

    if (settings.practiceMode === 'hard_scramble') {
      const aufs = ['', 'U ', 'U\' ', 'U2 '];
      const rots = ['', 'y ', 'y\' ', 'y2 '];
      const randomAuf1 = aufs[Math.floor(Math.random() * aufs.length)];
      const randomAuf2 = aufs[Math.floor(Math.random() * aufs.length)];
      const randomRot = rots[Math.floor(Math.random() * rots.length)];
      selectedCase = {
        ...selectedCase,
        setup: `${randomAuf1}${randomRot}${selectedCase.setup} ${randomAuf2}`.trim()
      };
    }

    setCurrentCase(selectedCase);
    setShowAlg(false);
    setTime(0);
    setIsRunning(false);
  }, [getAvailableCases, settings.practiceMode, history, favoriteAlgs, currentCase]);

  useEffect(() => {
    nextScramble();
  }, [selectedSets, filterMode]);

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => {
        setTime((prev) => prev + 10);
      }, 10);
    } else if (!isRunning) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const handleTimerDown = useCallback((e?: Event | React.SyntheticEvent) => {
    if (isRunning) {
      // Stop timer
      setIsRunning(false);
      setShowAlg(true);
      if (currentCase) {
        addSolve({ caseName: currentCase.caseName, time });
      }
    } else if (!isRunning) {
      if (showAlg) {
        nextScramble();
      }
      setIsReady(true);
    }
  }, [isRunning, showAlg, currentCase, time, addSolve, nextScramble]);

  const handleTimerUp = useCallback((e?: Event | React.SyntheticEvent) => {
    if (isReady) {
      setIsReady(false);
      setIsRunning(true);
    }
  }, [isReady]);

  // Keyboard handling for timer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      // Prevent default scrolling for spacebar
      if (e.code === 'Space') {
        e.preventDefault();
      }

      if (isRunning) {
        handleTimerDown(e);
      } else if (!isRunning && e.code === 'Space') {
        handleTimerDown(e);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      if (e.code === 'Space') {
        e.preventDefault();
        handleTimerUp(e);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isRunning, isReady, handleTimerDown, handleTimerUp]);

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col md:flex-row">
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 border-r border-gray-200 dark:border-gray-800 p-6 overflow-y-auto bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="flex items-center space-x-2 mb-8">
          <Settings2 size={20} className="text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Practice Settings</h2>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Practice Mode
          </h3>
          <div className="relative">
            <select
              value={settings.practiceMode}
              onChange={(e) => updateSettings({ practiceMode: e.target.value as any })}
              className="w-full appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 py-3 px-4 pr-8 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            >
              <option value="random">Random Cases</option>
              <option value="srs">Smart Practice (SRS)</option>
              <option value="hard_scramble">Hard Scrambles</option>
              <option value="slowest">Slowest Cases</option>
              <option value="fastest">Fastest Cases</option>
              <option value="longest">Longest Algs (Moves)</option>
              <option value="shortest">Shortest Algs (Moves)</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Filter By Status
          </h3>
          <div className="flex flex-col gap-2">
            {[
              { id: 'all', label: 'All Cases', icon: Layers, color: 'text-blue-500' },
              { id: 'learning', label: 'Learning', icon: Circle, color: 'text-yellow-500 fill-yellow-500' },
              { id: 'learned', label: 'Learned', icon: GraduationCap, color: 'text-green-500' },
              { id: 'favorites', label: 'Favorites', icon: Star, color: 'text-yellow-400 fill-yellow-400' }
            ].map(mode => (
              <button
                key={mode.id}
                onClick={() => setFilterMode(mode.id as any)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 w-full text-left ${
                  filterMode === mode.id
                    ? 'bg-white dark:bg-gray-800 shadow-sm ring-1 ring-black/5 dark:ring-white/10 text-gray-900 dark:text-white font-semibold'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <mode.icon size={18} className={mode.color} />
                <span>{mode.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Select Sets
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {['T', 'U', 'L', 'Pi', 'S', 'AS', 'H', 'PLL'].map((set) => (
              <label key={set} className={`flex items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                selectedSets.includes(set) 
                  ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 shadow-sm' 
                  : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}>
                <input
                  type="checkbox"
                  checked={selectedSets.includes(set)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedSets([...selectedSets, set]);
                    } else {
                      setSelectedSets(selectedSets.filter(s => s !== set));
                    }
                  }}
                  className="sr-only"
                />
                <span className={`font-bold ${selectedSets.includes(set) ? 'text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>{set}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Clock size={14} />
              History
            </h3>
            <div className="flex gap-2 items-center">
              {ao5 && (
                <span className="text-xs font-mono bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 px-1.5 py-0.5 rounded">
                  Ao5: {formatTime(ao5)}
                </span>
              )}
              {ao12 && (
                <span className="text-xs font-mono bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 px-1.5 py-0.5 rounded">
                  Ao12: {formatTime(ao12)}
                </span>
              )}
              {history.length > 0 && (
                <button 
                  onClick={clearHistory} 
                  className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors ml-1"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2 hide-scrollbar">
            <AnimatePresence initial={false}>
              {history.slice().reverse().map((solve) => (
                <motion.div 
                  key={solve.id} 
                  initial={{ opacity: 0, height: 0, scale: 0.9 }}
                  animate={{ opacity: 1, height: 'auto', scale: 1 }}
                  exit={{ opacity: 0, height: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="flex justify-between items-center p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
                >
                  <span className="font-bold text-sm text-gray-700 dark:text-gray-300">{solve.caseName}</span>
                  <span className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">{formatTime(solve.time)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {history.length === 0 && (
              <div className="text-sm text-gray-500 text-center py-6 bg-white/50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                No solves yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Practice Area */}
      <div 
        className="flex-1 flex flex-col items-center justify-center p-8 relative select-none touch-manipulation"
        onTouchStart={handleTimerDown}
        onTouchEnd={handleTimerUp}
        onMouseDown={(e) => {
          if (e.button === 0 && (e.target as HTMLElement).closest('button') === null && (e.target as HTMLElement).closest('select') === null) {
            handleTimerDown();
          }
        }}
        onMouseUp={(e) => {
          if (e.button === 0 && (e.target as HTMLElement).closest('button') === null && (e.target as HTMLElement).closest('select') === null) {
            handleTimerUp();
          }
        }}
      >
        {currentCase ? (
          <div className="w-full max-w-2xl flex flex-col items-center">
            <div className="text-center mb-12">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-2 font-medium uppercase tracking-widest">
                Scramble
              </div>
              <AnimatePresence mode="wait">
                <motion.div 
                  key={currentCase.setup}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.15 }}
                  className="text-2xl md:text-3xl font-mono font-bold text-center leading-relaxed"
                >
                  {currentCase.setup}
                </motion.div>
              </AnimatePresence>
            </div>

            {settings.showTimer && (
              <div 
                className={`text-8xl md:text-9xl font-mono font-bold mb-12 tabular-nums transition-colors ${
                  isReady ? 'text-green-500' : 'text-gray-900 dark:text-white'
                }`}
              >
                {formatTime(time)}
              </div>
            )}

            <div className="text-gray-500 dark:text-gray-400 mb-8 text-center">
              Hold <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-800 rounded font-mono text-sm mx-1">Space</kbd> or <span className="font-bold">Tap</span> to start, press <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-800 rounded font-mono text-sm mx-1">Any Key</kbd> or <span className="font-bold">Tap</span> to stop.
            </div>

            {showAlg && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-800"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-48 h-48 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden">
                    <CubeViewer 
                      alg={favoriteAlgs[currentCase.caseName] || currentCase.algs[0]} 
                      setup={currentCase.setup} 
                      interactive={false} 
                      viewMode={settings.viewMode} 
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <h3 className="text-2xl font-bold">{currentCase.caseName}</h3>
                      <span className="px-2.5 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 rounded-md text-xs font-bold uppercase tracking-wider">{currentCase.setName} Set</span>
                      {currentCase.subgroup && (
                        <span className="px-2.5 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 rounded-md text-xs font-bold uppercase tracking-wider">{currentCase.subgroup}</span>
                      )}
                    </div>
                    
                    <div className="mb-5">
                      <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Scramble</div>
                      <div className="font-mono text-sm bg-gray-100/80 dark:bg-gray-800/80 p-2.5 rounded-lg border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 shadow-inner">
                        {currentCase.setup}
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Algorithms</div>
                    <ul className="space-y-2.5">
                      {currentCase.algs.slice(0, 3).map((alg: string, i: number) => {
                        const isFavAlg = favoriteAlgs[currentCase.caseName] === alg || (!favoriteAlgs[currentCase.caseName] && i === 0);
                        return (
                          <li 
                            key={i} 
                            onClick={() => setFavoriteAlg(currentCase.caseName, alg)}
                            className={`font-mono text-lg p-3 rounded-lg border cursor-pointer flex justify-between items-center group transition-all duration-200 ${
                              isFavAlg 
                                ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm' 
                                : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                          >
                            <span className="truncate mr-2">{alg}</span>
                            <Star 
                              size={18} 
                              className={`flex-shrink-0 transition-colors ${
                                isFavAlg 
                                  ? 'text-blue-500 fill-blue-500' 
                                  : 'text-transparent group-hover:text-gray-300 dark:group-hover:text-gray-600'
                              }`} 
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-2xl font-bold mb-2">No cases found</h2>
            <p>Try selecting more sets or changing your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
