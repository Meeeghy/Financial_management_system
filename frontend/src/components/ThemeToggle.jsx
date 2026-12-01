import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export default function ThemeToggle() {
  const [theme, toggleTheme] = useTheme();

  return (
    <button 
      onClick={toggleTheme}
      className="flex items-center gap-3 bg-[var(--bg-secondary)] hover:bg-white/[0.04] px-4 py-2.5 rounded-2xl transition-all border border-[var(--border-color)] cursor-pointer text-sm font-semibold select-none shadow-sm"
    >
      {/* Switch Pill */}
      <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 relative shrink-0 ${theme === 'dark' ? 'bg-[var(--accent-green)]' : 'bg-[var(--accent-blue)]'}`}>
        <div className={`w-4 h-4 rounded-full shadow-md transition-transform duration-200 ${theme === 'dark' ? 'bg-[#0a0a0f] translate-x-5' : 'bg-white translate-x-0'}`} />
      </div>
      
      {/* Label & Icon */}
      <div className="flex items-center gap-2">
        {theme === 'dark' ? (
          <>
            <Moon className="w-4 h-4 text-[var(--accent-green)]" />
            <span className="text-[var(--text-secondary)] font-bold">Dark</span>
          </>
        ) : (
          <>
            <Sun className="w-4 h-4 text-[var(--accent-blue)]" />
            <span className="text-[var(--text-secondary)] font-bold">Light</span>
          </>
        )}
      </div>
    </button>
  );
}
