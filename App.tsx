
import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { 
  LayoutDashboard, 
  Lightbulb, 
  BookOpen, 
  FileText, 
  Users, 
  MessageSquare,
  Menu,
  X,
  Bell,
  ChevronRight,
  GraduationCap,
  ListChecks,
  LogOut,
  UserRound,
  Moon,
  Sun,
  CheckCheck,
  Trash2,
  BookMarked,
  Award,
  Search
} from 'lucide-react';
import { AppView, Project, AppUser, AppNotification } from './types';
import pppLogo from './ppp_logo.png';
import ProjectDashboard from './components/ProjectDashboard';
import AuthScreen from './components/AuthScreen';
import ProfileModal from './components/ProfileModal';
import ToastContainer from './components/ToastContainer';
import CommandPalette from './components/CommandPalette';

const IdeationWizard = lazy(() => import('./components/IdeationWizard'));
const GuidancePanel = lazy(() => import('./components/GuidancePanel'));
const DocumentationEditor = lazy(() => import('./components/DocumentationEditor'));
const CollaborationBoard = lazy(() => import('./components/CollaborationBoard'));
const VivaPrepPanel = lazy(() => import('./components/VivaPrepPanel'));
const AIChatbot = lazy(() => import('./components/AIChatbot'));
const TaskManager = lazy(() => import('./components/TaskManager'));
const LiteratureReviewPanel = lazy(() => import('./components/LiteratureReviewPanel'));
const ReviewStudioPanel = lazy(() => import('./components/ReviewStudioPanel'));
import { toast } from './services/toastService';
import { getCurrentUser, getUsers, logoutUser } from './services/authService';
import {
  requestNotificationPermission,
  subscribeNotifications,
  checkTaskAlerts,
  checkMilestoneAlerts,
  checkDeadlineReminders,
  markAsRead,
  markAllAsRead,
  dismissNotification,
  clearAllNotifications
} from './services/notificationService';
import { useTheme } from './components/ThemeContext';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(getCurrentUser());
  const [teamMembers, setTeamMembers] = useState<AppUser[]>(getUsers());
  const [showProfile, setShowProfile] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const headerMenusRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const unsubscribe = subscribeNotifications(setNotifications);
    return unsubscribe;
  }, []);

  // Close open header dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerMenusRef.current && !headerMenusRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(prev => !prev);
        return;
      }
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
        setUserMenuOpen(false);
        setMobileNavOpen(false);
        setCommandOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    requestNotificationPermission();
  }, [currentUser?.id]);

  // Real-time cross-tab sync for projects and team members
  useEffect(() => {
    if (!currentUser) return;
    const projectsKey = `Plan Panni Pannuvom_projects_${currentUser.id}`;
    const handleStorage = (event: StorageEvent) => {
      if (event.key === projectsKey && event.newValue) {
        try {
          setProjects(JSON.parse(event.newValue));
          toast.info('Synced project updates from another tab');
        } catch {
          // Ignore malformed storage data
        }
      }
      if (event.key === 'Plan Panni Pannuvom_users') {
        setTeamMembers(getUsers());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [currentUser?.id]);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  useEffect(() => {
    if (!selectedProject) return;
    if (selectedProject.tasks?.length) {
      checkTaskAlerts(selectedProject.tasks);
      checkDeadlineReminders(selectedProject.tasks);
    }
    if (selectedProject.roadmap?.length) {
      checkMilestoneAlerts(selectedProject.roadmap);
    }
  }, [selectedProject]);

  const handleAddProject = (newProject: Project) => {
    setProjects(prev => [...prev, newProject]);
    setSelectedProjectId(newProject.id);
    setActiveView('dashboard');
    toast.success(`Created "${newProject.title}"`);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  const handleDeleteProject = (projectId: string) => {
    const target = projects.find(p => p.id === projectId);
    setProjects(prev => prev.filter(p => p.id !== projectId));
    if (selectedProjectId === projectId) {
      setSelectedProjectId(null);
      setActiveView('dashboard');
    }
    if (target) {
      toast.info(`Removed "${target.title}"`);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      setLoadedUserId(null);
      return;
    }
    const stored = localStorage.getItem(`Plan Panni Pannuvom_projects_${currentUser.id}`);
    let parsed: Project[] = [];
    if (stored) {
      try {
        parsed = JSON.parse(stored) as Project[];
      } catch {
        parsed = [];
      }
    }
    setProjects(parsed);
    const lastId = localStorage.getItem(`ppp_last_project_${currentUser.id}`);
    if (lastId && parsed.some(p => p.id === lastId)) {
      setSelectedProjectId(lastId);
    } else if (parsed.length > 0) {
      setSelectedProjectId(parsed[0].id);
    } else {
      setSelectedProjectId(null);
    }
    setLoadedUserId(currentUser.id);
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser || loadedUserId !== currentUser.id) return;
    if (selectedProjectId) {
      localStorage.setItem(`ppp_last_project_${currentUser.id}`, selectedProjectId);
    } else {
      localStorage.removeItem(`ppp_last_project_${currentUser.id}`);
    }
  }, [selectedProjectId, currentUser?.id, loadedUserId]);

  useEffect(() => {
    if (!currentUser || loadedUserId !== currentUser.id) return;
    localStorage.setItem(`Plan Panni Pannuvom_projects_${currentUser.id}`, JSON.stringify(projects));
  }, [projects, currentUser?.id, loadedUserId]);

  useEffect(() => {
    setTeamMembers(getUsers());
  }, [currentUser]);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ideation', label: 'Project Ideation', icon: Lightbulb },
    { id: 'guidance', label: 'Tech Guidance', icon: BookOpen, disabled: !selectedProject },
    { id: 'docs', label: 'Documentation', icon: FileText, disabled: !selectedProject },
    { id: 'tasks', label: 'Task Manager', icon: ListChecks, disabled: !selectedProject },
    { id: 'collaboration', label: 'Team Space', icon: Users, disabled: !selectedProject },
    { id: 'literature', label: 'Literature Review', icon: BookMarked, disabled: !selectedProject },
    { id: 'review', label: 'Review Studio', icon: Award, disabled: !selectedProject },
    { id: 'viva', label: 'Viva Preparation', icon: MessageSquare, disabled: !selectedProject },
  ];

  if (!currentUser) {
    return <AuthScreen onAuthenticated={setCurrentUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex overflow-hidden text-slate-900 dark:text-zinc-100">
      {/* Mobile sidebar backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? 'w-60' : 'w-16'
        } ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } fixed md:static inset-y-0 left-0 transition-all duration-200 bg-white dark:bg-zinc-950 border-r border-slate-200/80 dark:border-zinc-800 flex flex-col z-50`}
      >
        <div className="h-14 px-4 flex items-center gap-2.5 border-b border-slate-200/80 dark:border-zinc-800 shrink-0">
          <div className="p-0.5 rounded-lg bg-white shrink-0">
            <img
              src={pppLogo}
              alt="Plan Panni Pannuvom"
              className="w-8 h-8 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white hidden">
              <GraduationCap size={18} />
            </div>
          </div>
          {sidebarOpen && <span className="font-semibold text-sm tracking-tight text-slate-900 dark:text-white truncate">Plan Panni Pannuvom</span>}
        </div>

        <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (!item.disabled) {
                  setActiveView(item.id as AppView);
                  setMobileNavOpen(false);
                }
              }}
              disabled={item.disabled}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition-all ${
                activeView === item.id 
                  ? 'bg-indigo-50 dark:bg-zinc-800/90 text-indigo-700 dark:text-white font-semibold' 
                  : item.disabled
                    ? 'text-slate-300 dark:text-zinc-600 cursor-not-allowed'
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100/70 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <item.icon size={17} strokeWidth={activeView === item.id ? 2.25 : 1.75} className="shrink-0" />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
              {activeView === item.id && sidebarOpen && <ChevronRight size={14} className="ml-auto opacity-60 shrink-0" />}
            </button>
          ))}
        </nav>

        <div className="p-2.5 border-t border-slate-200/80 dark:border-zinc-800">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-slate-500 dark:text-zinc-400 hover:bg-slate-100/70 dark:hover:bg-zinc-900 rounded-lg transition-all"
          >
            {sidebarOpen ? <X size={17} /> : <Menu size={17} />}
            {sidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-14 bg-white/90 dark:bg-zinc-950/90 backdrop-blur border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between px-4 md:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(prev => !prev)}
              className="p-1.5 md:hidden text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg"
              aria-label="Toggle navigation menu"
            >
              <Menu size={18} />
            </button>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
              {menuItems.find(i => i.id === activeView)?.label}
            </h2>
            {selectedProject && (
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-slate-100/80 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-full max-w-[340px]">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-medium text-slate-700 dark:text-zinc-200 truncate">{selectedProject.title}</span>
                <select
                  aria-label="Project status"
                  value={selectedProject.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as Project['status'];
                    handleUpdateProject({ ...selectedProject, status: nextStatus });
                    toast.success(`Status updated to ${nextStatus}`);
                  }}
                  className="ml-0.5 text-[10px] font-semibold uppercase tracking-wide bg-white dark:bg-zinc-800 text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-zinc-700 rounded-full px-2 py-0.5 cursor-pointer focus:outline-none"
                >
                  <option value="ideation">Ideation</option>
                  <option value="planning">Planning</option>
                  <option value="implementation">Implementation</option>
                  <option value="documentation">Documentation</option>
                </select>
              </div>
            )}
          </div>
          
          <div ref={headerMenusRef} className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900 text-xs text-slate-500 dark:text-zinc-400 hover:border-indigo-400 transition-colors"
              aria-label="Open command palette"
              title="Quick Jump (Ctrl+K)"
            >
              <Search size={13} />
              <span className="hidden lg:inline">Quick Jump</span>
              <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">Ctrl+K</kbd>
            </button>
            <button
              onClick={toggleTheme}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen(prev => !prev);
                  setUserMenuOpen(false);
                }}
                className="relative p-1.5 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 flex items-center justify-center bg-rose-500 text-white text-[9px] font-bold rounded-full border-2 border-white dark:border-zinc-950">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800 dark:text-white">
                      Notifications {unreadCount > 0 && `(${unreadCount})`}
                    </span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                          title="Mark all as read"
                        >
                          <CheckCheck size={13} /> Read all
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          onClick={clearAllNotifications}
                          className="text-xs text-slate-400 hover:text-rose-500 transition-colors"
                          title="Clear all"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-gray-800">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-400">
                        You're all caught up! No active alerts.
                      </div>
                    ) : (
                      notifications.slice(0, 20).map(n => (
                        <div
                          key={n.id}
                          onClick={() => markAsRead(n.id)}
                          className={`px-4 py-3 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-gray-800 ${
                            !n.read ? 'bg-indigo-50/40 dark:bg-indigo-950/30' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-xs font-semibold ${
                              n.type === 'overdue'
                                ? 'text-rose-600 dark:text-rose-400'
                                : n.type === 'critical-path'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-slate-800 dark:text-white'
                            }`}>
                              {n.title}
                            </p>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                dismissNotification(n.id);
                              }}
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 shrink-0"
                              aria-label="Dismiss notification"
                            >
                              <X size={12} />
                            </button>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-gray-300 mt-1 leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="relative flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-zinc-800">
              <div className="text-right hidden md:block leading-tight">
                <p className="text-xs font-semibold text-slate-800 dark:text-white">{currentUser.fullName}</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">{currentUser.headline || 'Team Member'}</p>
              </div>
              <button
                onClick={() => {
                  setUserMenuOpen(prev => !prev);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-1.5"
                aria-label="Open profile menu"
              >
                <img
                  src={currentUser.avatarUrl || 'https://picsum.photos/seed/user/40/40'}
                  alt="Profile"
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-zinc-700"
                />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-black border border-slate-200 dark:border-gray-600 rounded-xl shadow-lg z-50">
                  <button
                    onClick={() => {
                      setShowProfile(true);
                      setUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-800 flex items-center gap-2"
                  >
                    <UserRound size={14} /> Profile
                  </button>
                  <button
                    onClick={() => {
                      logoutUser();
                      setCurrentUser(null);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
                  >
                    <LogOut size={14} /> Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth bg-slate-50/60 dark:bg-zinc-950">
          <Suspense
            fallback={
              <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
                <span className="text-xs font-medium">Loading workspace module...</span>
              </div>
            }
          >
            {activeView === 'dashboard' && (
              <ProjectDashboard 
                projects={projects} 
                onSelectProject={setSelectedProjectId} 
                onNewProject={() => setActiveView('ideation')}
                onNavigate={setActiveView}
                onDeleteProject={handleDeleteProject}
                onImportProject={(imported) => {
                  setProjects(prev => [...prev, imported]);
                  setSelectedProjectId(imported.id);
                  toast.success(`Loaded "${imported.title}"`);
                }}
                ownerName={currentUser.fullName}
                selectedProjectId={selectedProjectId}
              />
            )}
            {activeView === 'ideation' && (
              <IdeationWizard
                onComplete={handleAddProject}
                currentUser={currentUser}
                teamMembers={teamMembers}
              />
            )}
            {activeView === 'guidance' && selectedProject && (
              <GuidancePanel project={selectedProject} />
            )}
            {activeView === 'docs' && selectedProject && (
              <DocumentationEditor
                project={selectedProject}
                onUpdateProject={handleUpdateProject}
                currentUser={currentUser}
              />
            )}
            {activeView === 'tasks' && selectedProject && (
              <TaskManager
                project={selectedProject}
                onUpdateProject={handleUpdateProject}
                teamMembers={teamMembers.map(member => member.fullName)}
                currentUser={currentUser}
              />
            )}
            {activeView === 'collaboration' && selectedProject && (
              <CollaborationBoard
                project={selectedProject}
                onUpdateProject={handleUpdateProject}
                teamMembers={teamMembers.map(member => member.fullName)}
                currentUser={currentUser}
              />
            )}
            {activeView === 'literature' && selectedProject && (
              <LiteratureReviewPanel project={selectedProject} />
            )}
            {activeView === 'review' && selectedProject && (
              <ReviewStudioPanel
                project={selectedProject}
                teamMembers={teamMembers.map(member => member.fullName)}
                onNavigate={setActiveView}
              />
            )}
            {activeView === 'viva' && selectedProject && (
              <VivaPrepPanel project={selectedProject} />
            )}
          </Suspense>
        </div>
      </main>
      {/* AI Chatbot Floating Button + Full-page Overlay */}
      <Suspense fallback={null}>
        <AIChatbot project={selectedProject} />
      </Suspense>
      <ToastContainer />
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={projects}
        selectedProject={selectedProject}
        theme={theme}
        onNavigate={setActiveView}
        onSelectProject={setSelectedProjectId}
        onToggleTheme={toggleTheme}
      />
      {showProfile && (
        <ProfileModal
          user={currentUser}
          onClose={() => setShowProfile(false)}
          onUpdated={updated => {
            setCurrentUser(updated);
            setTeamMembers(getUsers());
          }}
        />
      )}
    </div>
  );
};

export default App;
