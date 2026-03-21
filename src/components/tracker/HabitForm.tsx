import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Habit, HABIT_COLORS } from '../../types';

interface HabitFormProps {
  editingHabit?: Habit | null;
  onSubmit: (name: string, color: string) => void;
  onCancel: () => void;
}

export default function HabitForm({ editingHabit, onSubmit, onCancel }: HabitFormProps) {
  const [name, setName] = useState(editingHabit?.name || '');
  const [color, setColor] = useState(editingHabit?.color || HABIT_COLORS[0]);
  const [showCustom, setShowCustom] = useState(false);
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Prevent background scroll
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => setVisible(true));
    inputRef.current?.focus();

    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onCancel, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim(), color);
    }
  };

  // Handle Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const modal = (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-200 ${
        visible ? 'bg-black/30 backdrop-blur-sm' : 'bg-transparent backdrop-blur-none'
      }`}
      onClick={handleClose}
      style={{ margin: 0 }}
    >
      <form
        onClick={e => e.stopPropagation()}
        onSubmit={handleSubmit}
        className={`bg-white dark:bg-[#0a0a0a] rounded-2xl shadow-2xl w-full max-w-md transition-all duration-200 overflow-hidden ${
          visible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-0">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {editingHabit ? 'Edit Habit' : 'Create New Habit'}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 -mr-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 4L12 12M12 4L4 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pt-5 pb-6">
          {/* Name */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Morning Run, Read 30 min..."
              className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-[#1c1c1c] rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 dark:bg-[#050505] focus:bg-white dark:focus:bg-[#0a0a0a] dark:text-gray-100 transition-all placeholder-gray-400 dark:placeholder-gray-600"
            />
          </div>

          {/* Color */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5">
              Color
            </label>
            <div className="flex flex-wrap gap-2.5 items-center">
              {HABIT_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { setColor(c); setShowCustom(false); }}
                  className={`w-9 h-9 rounded-xl transition-all duration-200 ${
                    color === c && !showCustom ? 'scale-110 shadow-lg ring-2 ring-offset-2' : 'hover:scale-105 shadow-sm'
                  }`}
                  style={{
                    backgroundColor: c,
                    ['--tw-ring-color' as string]: c,
                  }}
                />
              ))}
              {/* Custom color picker */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowCustom(true);
                    setTimeout(() => colorInputRef.current?.click(), 50);
                  }}
                  className={`w-9 h-9 rounded-xl transition-all duration-200 border-2 border-dashed flex items-center justify-center ${
                    showCustom
                      ? 'scale-110 shadow-lg ring-2 ring-offset-2'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 hover:scale-105'
                  }`}
                  style={showCustom ? {
                    backgroundColor: color,
                    borderColor: color,
                    ['--tw-ring-color' as string]: color,
                  } : undefined}
                  title="Pick custom color"
                >
                  {!showCustom && (
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 dark:text-gray-500">
                      <circle cx="10" cy="10" r="7" />
                      <path d="M10 7v6M7 10h6" />
                    </svg>
                  )}
                </button>
                <input
                  ref={colorInputRef}
                  type="color"
                  value={color}
                  onChange={(e) => {
                    setColor(e.target.value);
                    setShowCustom(true);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  tabIndex={-1}
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#050505] border border-gray-100 dark:border-[#141414] flex items-center gap-3">
            <div className="w-4 h-4 rounded-md shadow-sm shrink-0" style={{ backgroundColor: color }} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
              {name.trim() || 'Your habit name'}
            </span>
            <div className="ml-auto flex gap-1 shrink-0">
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-md shadow-sm"
                  style={{ backgroundColor: i <= 2 ? color : '#f3f4f6' }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 justify-end px-6 py-4 bg-gray-50 dark:bg-[#050505] border-t border-gray-100 dark:border-[#141414]">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200/60 dark:hover:bg-white/5 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim()}
            className="px-5 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md active:scale-[0.98]"
          >
            {editingHabit ? 'Save Changes' : 'Create Habit'}
          </button>
        </div>
      </form>
    </div>
  );

  // Render via portal so it's not clipped by parent overflow:hidden
  return createPortal(modal, document.body);
}
