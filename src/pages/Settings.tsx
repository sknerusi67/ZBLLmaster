import React from 'react';
import { Moon, Sun, Timer, Palette, Box, Square, Download, Upload } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../store';

export default function Settings() {
  const { settings, updateSettings, exportData, importData } = useStore();

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zbll-master-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importData(content)) {
        alert('Data imported successfully!');
      } else {
        alert('Failed to import data. Invalid format.');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 md:p-12">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {/* Dark Mode */}
        <motion.div variants={item} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-xl">
              {settings.darkMode ? <Moon size={24} /> : <Sun size={24} />}
            </div>
            <div>
              <h3 className="text-lg font-semibold">Dark Mode</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Toggle dark theme across the app</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={settings.darkMode}
              onChange={(e) => updateSettings({ darkMode: e.target.checked })}
            />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
          </label>
        </motion.div>

        {/* Show Timer */}
        <motion.div variants={item} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 rounded-xl">
              <Timer size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Practice Timer</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Show the timer during practice mode</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={settings.showTimer}
              onChange={(e) => updateSettings({ showTimer: e.target.checked })}
            />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-green-600"></div>
          </label>
        </motion.div>

        {/* View Mode */}
        <motion.div variants={item} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 rounded-xl">
              {settings.viewMode === '3D' ? <Box size={24} /> : <Square size={24} />}
            </div>
            <div>
              <h3 className="text-lg font-semibold">Cube Visualization</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Switch between 2D and 3D cube views</p>
            </div>
          </div>
          <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-lg">
            <button
              onClick={() => updateSettings({ viewMode: '2D' })}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                settings.viewMode === '2D'
                  ? 'bg-white dark:bg-gray-800 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              2D
            </button>
            <button
              onClick={() => updateSettings({ viewMode: '3D' })}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                settings.viewMode === '3D'
                  ? 'bg-white dark:bg-gray-800 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              3D
            </button>
          </div>
        </motion.div>

        {/* App Theme */}
        <motion.div variants={item} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-xl">
              <Palette size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">App Theme</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Customize the background gradient</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'default', label: 'Default', color: 'bg-gray-500' },
              { id: 'ocean', label: 'Ocean', color: 'bg-blue-500' },
              { id: 'sunset', label: 'Sunset', color: 'bg-orange-500' },
              { id: 'forest', label: 'Forest', color: 'bg-emerald-500' },
              { id: 'midnight', label: 'Midnight', color: 'bg-indigo-500' },
            ].map((theme) => (
              <button
                key={theme.id}
                onClick={() => updateSettings({ appTheme: theme.id as any })}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  settings.appTheme === theme.id
                    ? 'bg-gray-100 dark:bg-gray-700 shadow-sm ring-1 ring-gray-300 dark:ring-gray-600'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-750'
                }`}
              >
                <span className={`w-3 h-3 rounded-full ${theme.color}`}></span>
                {theme.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Data Management */}
        <motion.div variants={item} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400 rounded-xl">
              <Download size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Data Management</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Backup or restore your progress and settings</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors"
            >
              <Download size={18} />
              Export
            </button>
            <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">
              <Upload size={18} />
              Import
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
            </label>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
