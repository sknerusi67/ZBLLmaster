import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Star, GraduationCap, Circle, Printer, Maximize2, X, ChevronLeft, ChevronRight, BarChart2, Trash2, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { toPng } from 'html-to-image';
import { useStore, AlgStatus } from '../store';
import zbllData from '../data/zbll.json';
import { CubeViewer } from '../components/CubeViewer';

const sets = ['All', 'T', 'U', 'L', 'Pi', 'S', 'AS', 'H', 'PLL'];

export default function Learning() {
  const [activeSet, setActiveSet] = useState('All');
  const [activeSubgroup, setActiveSubgroup] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [showPrintMenu, setShowPrintMenu] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  const { progress, favorites, favoriteAlgs, settings, setProgress, toggleFavorite, setFavoriteAlg } = useStore();

  const availableSubgroups = useMemo(() => {
    if (activeSet === 'All') return [];
    const subgroups = new Set<string>();
    zbllData.forEach((c) => {
      if (c.setName === activeSet && c.subgroup) {
        subgroups.add(c.subgroup);
      }
    });
    return ['All', ...Array.from(subgroups).sort()];
  }, [activeSet]);

  const filteredCases = useMemo(() => {
    return zbllData.filter((c) => {
      const matchesSet = activeSet === 'All' || c.setName === activeSet;
      const matchesSubgroup = activeSubgroup === 'All' || c.subgroup === activeSubgroup;
      const matchesSearch = c.caseName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            c.algs.some((alg: string) => alg.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesSet && matchesSubgroup && matchesSearch;
    });
  }, [activeSet, activeSubgroup, searchQuery]);

  const handleSetChange = (set: string) => {
    setActiveSet(set);
    setActiveSubgroup('All');
  };

  const getStatusIcon = (status: AlgStatus) => {
    switch (status) {
      case 'learned': return <GraduationCap className="text-green-500" size={20} />;
      case 'learning': return <Circle className="text-yellow-500 fill-yellow-500" size={20} />;
      default: return <Circle className="text-gray-300 dark:text-gray-600" size={20} />;
    }
  };

  const statsData = useMemo(() => {
    return sets.filter(s => s !== 'All').map(set => {
      const setCases = zbllData.filter(c => c.setName === set);
      const learned = setCases.filter(c => progress[c.caseName] === 'learned').length;
      const learning = setCases.filter(c => progress[c.caseName] === 'learning').length;
      const unlearned = setCases.length - learned - learning;
      return { name: set, learned, learning, unlearned };
    });
  }, [progress]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (focusedIndex === null) return;
      if (e.key === 'Escape') setFocusedIndex(null);
      if (e.key === 'ArrowLeft') setFocusedIndex(prev => prev !== null && prev > 0 ? prev - 1 : prev);
      if (e.key === 'ArrowRight') setFocusedIndex(prev => prev !== null && prev < filteredCases.length - 1 ? prev + 1 : prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedIndex, filteredCases.length]);

  const handlePrint = () => {
    setShowPrintMenu(false);
    window.print();
  };

  const [cubeDataUrl, setCubeDataUrl] = useState<string | null>(null);

  const handleDownloadPng = () => {
    setShowPrintMenu(false);
    setIsCapturing(true);
    
    // Use our backend proxy to fetch the image, avoiding CORS issues
    const setup = filteredCases[focusedIndex!].setup;
    const proxyUrl = `/api/visualcube?setup=${encodeURIComponent(setup)}`;
    
    setCubeDataUrl(proxyUrl);
    
    // Wait for the image to load before capturing
    setTimeout(async () => {
      if (printRef.current) {
        try {
          const dataUrl = await toPng(printRef.current, {
            quality: 1.0,
            pixelRatio: 2,
            backgroundColor: '#ffffff'
          });
          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = `ZBLL_${filteredCases[focusedIndex!].caseName.replace(/\s+/g, '_')}.png`;
          a.click();
        } catch (err) {
          console.error("Failed to generate PNG", err);
          alert("Failed to generate image.");
        } finally {
          setIsCapturing(false);
          setCubeDataUrl(null);
        }
      }
    }, 1000); // Give it a second to load the image
  };

  return (
    <div className="h-full flex flex-col print:h-auto print:block">
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 print:hidden">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-4">
          <div className="flex flex-col gap-3 w-full sm:w-auto">
            <div className="flex space-x-1.5 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar bg-gray-100/80 dark:bg-gray-800/80 p-1 rounded-full border border-gray-200/50 dark:border-gray-700/50 shadow-inner">
              {sets.map((set) => (
                <button
                  key={set}
                  onClick={() => handleSetChange(set)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                    activeSet === set
                      ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  {set}
                </button>
              ))}
            </div>
            {availableSubgroups.length > 1 && (
              <div className="flex space-x-1.5 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar bg-gray-100/80 dark:bg-gray-800/80 p-1 rounded-full border border-gray-200/50 dark:border-gray-700/50 shadow-inner w-max">
                {availableSubgroups.map((subgroup) => (
                  <button
                    key={subgroup}
                    onClick={() => setActiveSubgroup(subgroup)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-300 ${
                      activeSubgroup === subgroup
                        ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    {subgroup}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search algorithms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <button
              onClick={() => setShowStats(!showStats)}
              className={`p-2 rounded-lg transition-colors ${showStats ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'}`}
              title="Toggle Progress Graph"
            >
              <BarChart2 size={20} />
            </button>
          </div>
        </div>
        
        {showStats && (
          <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-top-4 print:hidden">
            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Learning Progress</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }}
                    itemStyle={{ color: '#F3F4F6' }}
                  />
                  <Legend />
                  <Bar dataKey="learned" name="Learned" stackId="a" fill="#10B981" />
                  <Bar dataKey="learning" name="Learning" stackId="a" fill="#F59E0B" />
                  <Bar dataKey="unlearned" name="Unlearned" stackId="a" fill="#E5E7EB" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="text-sm text-gray-500 dark:text-gray-400 print:hidden">
          Showing {filteredCases.length} cases
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto p-4 print:overflow-visible print:p-0 print:m-4 ${focusedIndex !== null ? 'print:hidden' : ''}`}>
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:grid-cols-2 print:gap-4" id="printable-flashcards">
          <AnimatePresence mode="popLayout">
            {filteredCases.map((c, index) => {
              const status = progress[c.caseName] || 'unlearned';
              const isFav = favorites[c.caseName] || false;

              return (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={c.caseName} 
                  className="flashcard bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col print:break-inside-avoid print:border-gray-300 print:shadow-none"
                >
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 print:bg-transparent print:border-gray-300">
                  <div>
                    <h3 className="font-bold text-lg">{c.caseName}</h3>
                    {c.subgroup && <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{c.subgroup}</span>}
                  </div>
                  <div className="flex items-center space-x-3 print:hidden">
                    <button
                      onClick={() => {
                        const nextStatus: Record<AlgStatus, AlgStatus> = {
                          unlearned: 'learning',
                          learning: 'learned',
                          learned: 'unlearned'
                        };
                        setProgress(c.caseName, nextStatus[status]);
                      }}
                      className="hover:scale-110 transition-transform"
                      title="Toggle Status"
                    >
                      {getStatusIcon(status)}
                    </button>
                    <button
                      onClick={() => toggleFavorite(c.caseName)}
                      className="hover:scale-110 transition-transform"
                    >
                      <Star
                        size={20}
                        className={isFav ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-gray-600'}
                      />
                    </button>
                  </div>
                </div>
                
                <div className="flashcard-cube h-48 bg-gray-100 dark:bg-gray-900 relative group/cube print:bg-transparent">
                  <CubeViewer alg={c.algs[0]} setup={c.setup} viewMode={settings.viewMode} interactive={false} className="w-full h-full" />
                  <button 
                    onClick={() => setFocusedIndex(index)}
                    className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover/cube:bg-black/10 dark:group-hover/cube:bg-black/30 transition-all opacity-0 group-hover/cube:opacity-100 z-10 print:hidden"
                  >
                    <div className="bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg transform scale-90 group-hover/cube:scale-100 transition-transform">
                      <Maximize2 size={20} className="text-gray-700 dark:text-gray-300" />
                    </div>
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                      Scramble
                    </div>
                    <div className="font-mono text-xs bg-gray-100/80 dark:bg-gray-800/80 p-2 rounded-lg border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 shadow-inner print:border-gray-300 print:bg-transparent print:text-black print:shadow-none">
                      {c.setup}
                    </div>
                  </div>
                  
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Algorithms
                  </div>
                  <ul className="space-y-2 flex-1">
                    {c.algs.slice(0, 3).map((alg: string, i: number) => {
                      const isFavAlg = favoriteAlgs[c.caseName] === alg || (!favoriteAlgs[c.caseName] && i === 0);
                      return (
                        <li 
                          key={i} 
                          onClick={() => setFavoriteAlg(c.caseName, alg)}
                          className={`font-mono text-sm p-2 rounded-lg border cursor-pointer flex justify-between items-center group transition-all duration-200 print:border-gray-300 print:bg-transparent print:text-black print:shadow-none ${
                            isFavAlg 
                              ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm' 
                              : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          <span className="truncate mr-2">{alg}</span>
                          <Star 
                            size={14} 
                            className={`flex-shrink-0 transition-colors print:hidden ${
                              isFavAlg 
                                ? 'text-blue-500 fill-blue-500' 
                                : 'text-transparent group-hover:text-gray-300 dark:group-hover:text-gray-600'
                            }`} 
                          />
                        </li>
                      );
                    })}
                    {c.algs.length > 3 && (
                      <li className="text-xs text-gray-500 text-center italic print:hidden pt-1">
                        +{c.algs.length - 3} more
                      </li>
                    )}
                  </ul>
                </div>
              </motion.div>
            );
          })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Focus Mode Modal */}
      <AnimatePresence>
        {focusedIndex !== null && filteredCases[focusedIndex] && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:bg-white print:p-0 print:block"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden relative print:hidden"
            >
            <div className="absolute top-4 right-14 z-20 print:hidden">
              <button 
                onClick={handleDownloadPng} 
                className="p-2 bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors backdrop-blur-md"
                title="Download PNG"
              >
                <Download size={20} />
              </button>
            </div>
            <button 
              onClick={() => setFocusedIndex(null)} 
              className="absolute top-4 right-4 z-20 p-2 bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors backdrop-blur-md print:hidden"
            >
              <X size={20} />
            </button>
            
            <div className="flex flex-col md:flex-row h-full overflow-y-auto print:overflow-visible print:h-auto">
              {/* Left side: Cube Viewer & Navigation */}
              <div className="w-full md:w-1/2 bg-gray-50 dark:bg-gray-950 p-8 flex flex-col items-center justify-center relative min-h-[300px]">
                <button 
                  onClick={() => setFocusedIndex(prev => prev !== null && prev > 0 ? prev - 1 : prev)}
                  disabled={focusedIndex === 0}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white dark:bg-gray-800 rounded-full shadow-md disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors z-10 print:hidden"
                >
                  <ChevronLeft size={24} />
                </button>
                
                <div className="w-full max-w-[280px] aspect-square">
                  <CubeViewer 
                    alg={favoriteAlgs[filteredCases[focusedIndex].caseName] || filteredCases[focusedIndex].algs[0]} 
                    setup={filteredCases[focusedIndex].setup} 
                    interactive={true} 
                    viewMode="3D" 
                    className="w-full h-full"
                  />
                </div>

                <button 
                  onClick={() => setFocusedIndex(prev => prev !== null && prev < filteredCases.length - 1 ? prev + 1 : prev)}
                  disabled={focusedIndex === filteredCases.length - 1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white dark:bg-gray-800 rounded-full shadow-md disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors z-10 print:hidden"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              {/* Right side: Info */}
              <div className="w-full md:w-1/2 p-8 flex flex-col">
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-3xl font-bold">{filteredCases[focusedIndex].caseName}</h2>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 rounded-md text-sm font-bold uppercase tracking-wider">
                    {filteredCases[focusedIndex].setName} Set
                  </span>
                  {filteredCases[focusedIndex].subgroup && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 rounded-md text-sm font-bold uppercase tracking-wider">
                      {filteredCases[focusedIndex].subgroup}
                    </span>
                  )}
                </div>

                <div className="mb-6">
                  <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Scramble</div>
                  <div className="font-mono text-base bg-gray-100/80 dark:bg-gray-800/80 p-3.5 rounded-xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 shadow-inner">
                    {filteredCases[focusedIndex].setup}
                  </div>
                </div>

                <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Algorithms</div>
                <ul className="space-y-3 overflow-y-auto pr-2 hide-scrollbar flex-1">
                  {[...filteredCases[focusedIndex].algs, ...(useStore.getState().customAlgs[filteredCases[focusedIndex].caseName] || [])].map((alg: string, i: number) => {
                    const isFavAlg = favoriteAlgs[filteredCases[focusedIndex].caseName] === alg || (!favoriteAlgs[filteredCases[focusedIndex].caseName] && i === 0);
                    const isCustomAlg = i >= filteredCases[focusedIndex].algs.length;
                    return (
                      <li 
                        key={i} 
                        onClick={() => setFavoriteAlg(filteredCases[focusedIndex].caseName, alg)}
                        className={`font-mono text-base p-3.5 rounded-xl border cursor-pointer flex justify-between items-center group transition-all duration-200 ${
                          isFavAlg 
                            ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm' 
                            : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span className="truncate mr-3">{alg}</span>
                        <div className="flex items-center gap-2">
                          {isCustomAlg && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                useStore.getState().removeCustomAlg(filteredCases[focusedIndex].caseName, alg);
                              }}
                              className="text-gray-400 hover:text-red-500 transition-colors p-1"
                              title="Delete custom algorithm"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                          <Star 
                            size={20} 
                            className={`flex-shrink-0 transition-colors ${
                              isFavAlg 
                                ? 'text-blue-500 fill-blue-500' 
                                : 'text-transparent group-hover:text-gray-300 dark:group-hover:text-gray-600'
                            }`} 
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                
                <div className="mt-4 print:hidden">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem('customAlg') as HTMLInputElement;
                      if (input.value.trim()) {
                        useStore.getState().addCustomAlg(filteredCases[focusedIndex].caseName, input.value.trim());
                        input.value = '';
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input 
                      type="text" 
                      name="customAlg"
                      placeholder="Add custom algorithm..." 
                      className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                      Add
                    </button>
                  </form>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 print:hidden">
                  <span>Case {focusedIndex + 1} of {filteredCases.length}</span>
                  <span className="hidden sm:inline">Use <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded">←</kbd> <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded">→</kbd> to navigate</span>
                </div>
              </div>
            </div>
          </motion.div>
          
          {/* Print-only layout */}
          <div 
            ref={printRef}
            className={`flex flex-col items-center justify-start bg-white text-black p-12 fixed top-0 left-0 ${isCapturing ? 'z-[9999] opacity-100' : 'z-[-1] opacity-0 pointer-events-none'}`}
            style={{ width: '1000px', height: '1000px' }}
          >
            <h1 className="text-[#00FF00] font-black text-6xl tracking-widest mb-12 uppercase z-20">ZBLL</h1>
            
            <div className="relative w-full flex flex-col items-center justify-center flex-1">
              {/* Background text */}
              <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none z-0">
                <span className="text-[20rem] font-black text-gray-500 tracking-tighter whitespace-nowrap leading-none select-none opacity-40">
                  {filteredCases[focusedIndex].caseName}
                </span>
              </div>
              
              {/* Cube */}
              <div className="w-[500px] h-[500px] relative z-10 mb-12 flex items-center justify-center">
                {cubeDataUrl ? (
                  <img src={cubeDataUrl} alt="Cube Case" className="w-full h-full object-contain drop-shadow-2xl" />
                ) : (
                  <CubeViewer 
                    alg={favoriteAlgs[filteredCases[focusedIndex].caseName] || filteredCases[focusedIndex].algs[0]} 
                    setup={filteredCases[focusedIndex].setup} 
                    interactive={false} 
                    viewMode="2D" 
                    className="w-full h-full drop-shadow-2xl print-cube-viewer"
                  />
                )}
              </div>
              
              {/* Scramble */}
              <div className="text-5xl font-black font-mono text-center mb-12 z-10 tracking-tight px-8 w-full">
                {filteredCases[focusedIndex].setup}
              </div>
              
              {/* Solution */}
              <div className="flex flex-col items-center z-10 w-full px-8">
                <div className="text-3xl font-black tracking-widest mb-6 text-black">solution:</div>
                <div className="text-6xl font-black font-mono text-center tracking-tight leading-tight w-full">
                  {favoriteAlgs[filteredCases[focusedIndex].caseName] || filteredCases[focusedIndex].algs[0]}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </div>
  );
}
