import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  LayoutDashboard,
  Lightbulb,
  BookOpen,
  FileText,
  ListChecks,
  Users,
  MessageSquare,
  BookMarked,
  Award,
  Moon,
  Sun,
  ArrowRight,
  FolderKanban
} from 'lucide-react';
import { AppView, Project } from '../types';

interface PaletteAction {
  id: string;
  label: string;
  subtitle?: string;
  group: 'Navigation' | 'Projects' | 'Quick Actions';
  icon: React.ComponentType<{ size?: number; className?: string }>;
  run: () => void;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  selectedProject: Project | undefined;
  theme: 'light' | 'dark';
  onNavigate: (view: AppView) => void;
  onSelectProject: (id: string) => void;
  onToggleTheme: () => void;
}

const CommandPalette: React.FC<Props> = ({
  isOpen,
  onClose,
  projects,
  selectedProject,
  theme,
  onNavigate,
  onSelectProject,
  onToggleTheme,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const actions = useMemo<PaletteAction[]>(() => {
    const hasProj = Boolean(selectedProject);
    const navItems: PaletteAction[] = [
      { id: 'nav-dashboard', label: 'Dashboard', subtitle: 'Overview & KPIs', group: 'Navigation', icon: LayoutDashboard, run: () => onNavigate('dashboard') },
      { id: 'nav-ideation', label: 'Project Ideation', subtitle: 'AI Idea Generator', group: 'Navigation', icon: Lightbulb, run: () => onNavigate('ideation') },
    ];
    if (hasProj) {
      navItems.push(
        { id: 'nav-guidance', label: 'Tech Guidance', subtitle: 'Stack, algorithms & roadmap', group: 'Navigation', icon: BookOpen, run: () => onNavigate('guidance') },
        { id: 'nav-docs', label: 'Documentation Editor', subtitle: 'Abstract, PRD & SDD', group: 'Navigation', icon: FileText, run: () => onNavigate('docs') },
        { id: 'nav-tasks', label: 'Task Manager', subtitle: 'Tasks, priorities & exports', group: 'Navigation', icon: ListChecks, run: () => onNavigate('tasks') },
        { id: 'nav-collab', label: 'Team Space', subtitle: 'Kanban & collaboration', group: 'Navigation', icon: Users, run: () => onNavigate('collaboration') },
        { id: 'nav-lit', label: 'Literature Review', subtitle: 'Live CrossRef paper search & BibTeX', group: 'Navigation', icon: BookMarked, run: () => onNavigate('literature') },
        { id: 'nav-review', label: 'Review Studio', subtitle: 'Readiness score, Gantt & slide deck', group: 'Navigation', icon: Award, run: () => onNavigate('review') },
        { id: 'nav-viva', label: 'Viva Preparation', subtitle: 'Q&A & mock flashcard quiz', group: 'Navigation', icon: MessageSquare, run: () => onNavigate('viva') },
      );
    }

    const projectItems: PaletteAction[] = projects.map(p => ({
      id: `proj-${p.id}`,
      label: p.title,
      subtitle: `Switch project • ${p.status}`,
      group: 'Projects',
      icon: FolderKanban,
      run: () => {
        onSelectProject(p.id);
        onNavigate('dashboard');
      },
    }));

    const quickItems: PaletteAction[] = [
      {
        id: 'qa-theme',
        label: theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode',
        subtitle: 'Toggle appearance theme',
        group: 'Quick Actions',
        icon: theme === 'light' ? Moon : Sun,
        run: onToggleTheme,
      },
    ];

    return [...navItems, ...projectItems, ...quickItems];
  }, [projects, selectedProject, theme, onNavigate, onSelectProject, onToggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      a => a.label.toLowerCase().includes(q) || a.subtitle?.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-gray-800">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a view, project, or action..."
            className="w-full bg-transparent text-sm text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-gray-800 text-slate-500 border border-slate-200 dark:border-gray-700">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No matching commands found.</p>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                  idx === activeIndex
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800'
                }`}
              >
                <item.icon size={16} className="shrink-0 opacity-80" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{item.label}</p>
                  {item.subtitle && (
                    <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                  )}
                </div>
                <span className="text-[10px] font-medium text-slate-400 hidden sm:inline">{item.group}</span>
                <ArrowRight size={13} className="opacity-50 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
