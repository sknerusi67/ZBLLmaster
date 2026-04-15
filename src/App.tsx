import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Timer, Settings as SettingsIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from './store';
import Learning from './pages/Learning';
import Practice from './pages/Practice';
import Settings from './pages/Settings';

function TabContainer({ path, children }: { path: string, children: React.ReactNode }) {
  const location = useLocation();
  const isActive = location.pathname === path;
  
  return (
    <motion.div
      initial={false}
      animate={{ 
        opacity: isActive ? 1 : 0, 
        y: isActive ? 0 : 10,
        transitionEnd: {
          display: isActive ? 'block' : 'none'
        }
      }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 h-full w-full"
      style={{ 
        pointerEvents: isActive ? 'auto' : 'none',
        zIndex: isActive ? 10 : 0 
      }}
    >
      {children}
    </motion.div>
  );
}

function MainContent() {
  return (
    <div className="flex-1 overflow-hidden print:overflow-visible relative">
      <TabContainer path="/">
        <Learning />
      </TabContainer>
      <TabContainer path="/practice">
        <Practice />
      </TabContainer>
      <TabContainer path="/settings">
        <div className="h-full overflow-y-auto">
          <Settings />
        </div>
      </TabContainer>
    </div>
  );
}

export default function App() {
  const darkMode = useStore((state) => state.settings.darkMode);
  const appTheme = useStore((state) => state.settings.appTheme) || 'default';

  const getThemeClasses = () => {
    if (darkMode) {
      switch (appTheme) {
        case 'ocean': return 'dark bg-gradient-to-br from-slate-900 to-blue-950 text-white';
        case 'sunset': return 'dark bg-gradient-to-br from-stone-900 to-orange-950 text-white';
        case 'forest': return 'dark bg-gradient-to-br from-emerald-950 to-teal-950 text-white';
        case 'midnight': return 'dark bg-gradient-to-br from-indigo-950 to-purple-950 text-white';
        default: return 'dark bg-gray-900 text-white';
      }
    } else {
      switch (appTheme) {
        case 'ocean': return 'bg-gradient-to-br from-sky-50 to-blue-100 text-slate-900';
        case 'sunset': return 'bg-gradient-to-br from-orange-50 to-rose-100 text-stone-900';
        case 'forest': return 'bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-950';
        case 'midnight': return 'bg-gradient-to-br from-indigo-50 to-purple-100 text-indigo-950';
        default: return 'bg-gray-50 text-gray-900';
      }
    }
  };

  return (
    <div className={`min-h-screen ${getThemeClasses()} print:bg-white print:text-black`}>
      <Router>
        <div className="flex flex-col h-screen print:h-auto">
          <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md px-4 py-3 flex items-center justify-between sticky top-0 z-10 print:hidden">
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">ZBLL Master</h1>
            <nav className="flex space-x-1">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md flex items-center space-x-2 text-sm font-medium transition-all duration-200 ${
                    isActive ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400 shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  }`
                }
              >
                <BookOpen size={18} />
                <span className="hidden sm:inline">Learning</span>
              </NavLink>
              <NavLink
                to="/practice"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md flex items-center space-x-2 text-sm font-medium transition-all duration-200 ${
                    isActive ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400 shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  }`
                }
              >
                <Timer size={18} />
                <span className="hidden sm:inline">Practice</span>
              </NavLink>
              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md flex items-center space-x-2 text-sm font-medium transition-all duration-200 ${
                    isActive ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400 shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  }`
                }
              >
                <SettingsIcon size={18} />
                <span className="hidden sm:inline">Settings</span>
              </NavLink>
            </nav>
          </header>

          <main className="flex-1 overflow-hidden print:overflow-visible relative flex flex-col">
            <MainContent />
          </main>
        </div>
      </Router>
    </div>
  );
}

