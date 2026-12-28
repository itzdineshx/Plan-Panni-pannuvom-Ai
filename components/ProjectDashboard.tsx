
import React, { useState } from 'react';
import { AppView, Project } from '../types';
import {
  Plus,
  Clock,
  CheckCircle2,
  Layout,
  BookOpen,
  Users,
  Target,
  TrendingUp,
  AlertTriangle,
  Share2,
  Download,
  Search,
  Trash2,
  ArrowRight,
  FileText,
  ListChecks,
  MessageSquare,
  Upload,
  FileJson
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { downloadProjectSummaryReport, shareProjectSummary, exportProjectBackupJSON } from '../services/exportService';
import { PROJECT_TEMPLATES } from '../services/templateService';
import { toast } from '../services/toastService';

interface Props {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  onNavigate?: (view: AppView) => void;
  onDeleteProject?: (id: string) => void;
  onImportProject?: (project: Project) => void;
  ownerName?: string;
}

const ProjectDashboard: React.FC<Props> = ({
  projects,
  selectedProjectId,
  onSelectProject,
  onNewProject,
  onNavigate,
  onDeleteProject,
  onImportProject,
  ownerName = 'Owner',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const importInputRef = React.useRef<HTMLInputElement>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportProject) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Project;
      if (!parsed || !parsed.title) {
        throw new Error('Invalid project backup file.');
      }
      const imported: Project = {
        ...parsed,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        techStack: Array.isArray(parsed.techStack) ? parsed.techStack : [],
        algorithms: Array.isArray(parsed.algorithms) ? parsed.algorithms : [],
        datasets: Array.isArray(parsed.datasets) ? parsed.datasets : [],
        roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : [],
        vivaQuestions: Array.isArray(parsed.vivaQuestions) ? parsed.vivaQuestions : [],
      };
      onImportProject(imported);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to import project JSON.');
    }
  };
  const filteredProjects = projects.filter(p => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.problemStatement?.toLowerCase().includes(q) ||
      p.status.toLowerCase().includes(q)
    );
  });

  const data = [
    { name: 'Ph 1', progress: 100 },
    { name: 'Ph 2', progress: 75 },
    { name: 'Ph 3', progress: 30 },
    { name: 'Ph 4', progress: 0 },
  ];

  // Calculate completed documentation sections across all projects
  const totalDocSections = projects.length * 3;
  const completedDocSections = projects.reduce((count, p) => {
    let done = 0;
    if (p.abstract && p.abstract.trim().length > 0) done += 1;
    if (p.prd && p.prd.trim().length > 0) done += 1;
    if (p.designDoc && p.designDoc.trim().length > 0) done += 1;
    return count + done;
  }, 0);

  // Calculate task statistics for selected project
  const selectedProject = projects.find(p => p.id === selectedProjectId);
  const taskStats = selectedProject?.tasks ? {
    total: selectedProject.tasks.length,
    completed: selectedProject.tasks.filter(t => t.status === 'done').length,
    inProgress: selectedProject.tasks.filter(t => t.status === 'in-progress').length,
    todo: selectedProject.tasks.filter(t => t.status === 'todo').length,
    overdue: selectedProject.tasks.filter(t => {
      if (!t.deadline || t.deadline === 'No Deadline' || t.status === 'done') return false;
      return new Date(t.deadline) < new Date();
    }).length,
    progress: selectedProject.tasks.length > 0 ? 
      (selectedProject.tasks.filter(t => t.status === 'done').length / selectedProject.tasks.length) * 100 : 0
  } : null;

  const taskStatusData = taskStats ? [
    { name: 'Completed', value: taskStats.completed, color: '#10b981' },
    { name: 'In Progress', value: taskStats.inProgress, color: '#3b82f6' },
    { name: 'To Do', value: taskStats.todo, color: '#6b7280' },
    { name: 'Overdue', value: taskStats.overdue, color: '#ef4444' },
  ].filter(item => item.value > 0) : [];

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800">
        <div className="bg-indigo-50 dark:bg-zinc-800 p-4 rounded-2xl mb-4 text-indigo-600 dark:text-indigo-400">
          <Layout size={28} />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-1.5">No Projects Found</h3>
        <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-md mb-6">
          Start your academic journey with our AI ideation wizard, import a backup, or launch a starter template.
        </p>
        <div className="flex items-center gap-2.5 flex-wrap justify-center">
          <button 
            onClick={onNewProject}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm"
          >
            <Plus size={16} />
            New Project Ideation
          </button>
          {onImportProject && (
            <>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Import project backup JSON"
              />
              <button
                onClick={() => importInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 text-sm font-semibold hover:border-indigo-400 transition-all"
              >
                <Upload size={15} />
                Import Backup
              </button>
            </>
          )}
        </div>

        {onImportProject && (
          <div className="mt-8 max-w-2xl w-full">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Or start instantly with a template (no AI credits needed)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {PROJECT_TEMPLATES.map(tpl => (
                <button
                  key={tpl.id}
                  onClick={() => onImportProject(tpl.build(ownerName))}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {tpl.name}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{tpl.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-in fade-in duration-300">
      {selectedProject && (
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Project Summary & Backup</h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">Export, share, or import project JSON snapshots.</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {onImportProject && (
              <>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                  aria-label="Import project backup JSON"
                />
                <button
                  onClick={() => importInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-200 text-xs font-semibold hover:border-indigo-300 transition-colors"
                  title="Import project JSON backup"
                >
                  <Upload size={13} /> Import
                </button>
              </>
            )}
            <button
              onClick={() => {
                exportProjectBackupJSON(selectedProject);
                toast.success('Project JSON backup downloaded');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-200 text-xs font-semibold hover:border-indigo-300 transition-colors"
              title="Export full project backup as JSON"
            >
              <FileJson size={13} /> Backup JSON
            </button>
            <button
              onClick={() => {
                shareProjectSummary(selectedProject)
                  .then(() => toast.success('Project summary shared / copied!'))
                  .catch(() => {});
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-200 text-xs font-semibold hover:border-indigo-300 transition-colors"
            >
              <Share2 size={13} /> Share
            </button>
            <button
              onClick={() => {
                downloadProjectSummaryReport(selectedProject);
                toast.success('Summary report downloaded');
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
            >
              <Download size={13} /> Report
            </button>
          </div>
        </div>
      )}

      {/* Quick-Jump Real-Time Workflow Stepper */}
      {selectedProject && onNavigate && (
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Workflow — Jump to Stage
            </h4>
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 capitalize">
              {selectedProject.status}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {[
              {
                view: 'guidance' as AppView,
                label: 'Tech Guidance',
                icon: BookOpen,
                meta: `${selectedProject.techStack?.length || 0} stack items`,
                done: (selectedProject.techStack?.length || 0) > 0,
              },
              {
                view: 'docs' as AppView,
                label: 'Documentation',
                icon: FileText,
                meta: `${[selectedProject.abstract, selectedProject.prd, selectedProject.designDoc].filter(Boolean).length}/3 docs`,
                done: [selectedProject.abstract, selectedProject.prd, selectedProject.designDoc].filter(Boolean).length === 3,
              },
              {
                view: 'tasks' as AppView,
                label: 'Task Manager',
                icon: ListChecks,
                meta: `${taskStats?.completed || 0}/${taskStats?.total || 0} done`,
                done: Boolean(taskStats && taskStats.total > 0 && taskStats.completed === taskStats.total),
              },
              {
                view: 'collaboration' as AppView,
                label: 'Team Space',
                icon: Users,
                meta: `${selectedProject.roadmap?.length || 0} milestones`,
                done: (selectedProject.roadmap?.length || 0) > 0,
              },
              {
                view: 'viva' as AppView,
                label: 'Viva Prep',
                icon: MessageSquare,
                meta: 'AI Q&A Defense',
                done: Boolean(localStorage.getItem(`ppp_viva_${selectedProject.id}`)),
              },
            ].map(stage => (
              <button
                key={stage.view}
                onClick={() => onNavigate(stage.view)}
                className={`group flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                  stage.done
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-950/60 hover:border-indigo-400'
                }`}
              >
                <div className="w-full flex items-center justify-between mb-1.5">
                  <stage.icon
                    size={15}
                    className={stage.done ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}
                  />
                  <ArrowRight
                    size={12}
                    className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-white">{stage.label}</span>
                <span className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{stage.meta}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-zinc-400 text-xs font-medium">Active Projects</span>
            <div className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 p-1.5 rounded-lg"><Layout size={15} /></div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{projects.length}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-zinc-400 text-xs font-medium">Docs Completed</span>
            <div className="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 p-1.5 rounded-lg"><BookOpen size={15} /></div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{completedDocSections} / {totalDocSections}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-zinc-400 text-xs font-medium">Team Synergy</span>
            <div className="bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 p-1.5 rounded-lg"><Users size={15} /></div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">High</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Recent Projects</h3>
            <button onClick={onNewProject} className="text-indigo-600 dark:text-indigo-400 font-semibold text-xs hover:underline flex items-center gap-1">
              <Plus size={14} /> New Idea
            </button>
          </div>
          <div className="relative mb-3.5">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by title, problem, or status..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-800"
            />
          </div>
          <div className="space-y-2.5">
            {filteredProjects.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6">
                No projects match "{searchQuery}".
              </p>
            )}
            {filteredProjects.map((project) => {
              const totalTasks = project.tasks?.length || 0;
              const doneTasks = project.tasks?.filter(t => t.status === 'done').length || 0;
              const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
              return (
              <div 
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer group ${
                  selectedProjectId === project.id 
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30' 
                    : 'border-slate-200/70 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 bg-slate-50/40 dark:bg-zinc-950/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-0.5 truncate">{project.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">{project.problemStatement}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                     <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                       project.status === 'implementation' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                     }`}>
                       {project.status}
                     </span>
                     {onDeleteProject && (
                       <button
                         onClick={(e) => {
                           e.stopPropagation();
                           if (window.confirm(`Delete "${project.title}"? This cannot be undone.`)) {
                             onDeleteProject(project.id);
                           }
                         }}
                         className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-0 group-hover:opacity-100 transition-all"
                         aria-label={`Delete ${project.title}`}
                         title="Delete project"
                       >
                         <Trash2 size={13} />
                       </button>
                     )}
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-4 text-[11px] text-slate-400 dark:text-zinc-400">
                  <div className="flex items-center gap-1"><Clock size={11} /> {project.roadmap?.length || 0} milestones</div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 size={11} className="text-emerald-500" />
                    {totalTasks > 0 ? `${pct}% Done (${doneTasks}/${totalTasks})` : 'No tasks yet'}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {selectedProject && taskStats && (
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Task Progress</h3>
            
            {/* Task Statistics */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-3 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" size={14} />
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Completed</span>
                </div>
                <p className="text-lg font-bold tabular-nums text-emerald-800 dark:text-emerald-200">{taskStats.completed}</p>
              </div>
              <div className="bg-blue-50/70 dark:bg-blue-950/30 p-3 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <TrendingUp className="text-blue-600 dark:text-blue-400" size={14} />
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">In Progress</span>
                </div>
                <p className="text-lg font-bold tabular-nums text-blue-800 dark:text-blue-200">{taskStats.inProgress}</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-950/60 p-3 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <Target className="text-slate-600 dark:text-zinc-400" size={14} />
                  <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">Remaining</span>
                </div>
                <p className="text-lg font-bold tabular-nums text-slate-800 dark:text-white">{taskStats.todo}</p>
              </div>
              <div className="bg-rose-50/70 dark:bg-rose-950/30 p-3 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="text-rose-600 dark:text-rose-400" size={14} />
                  <span className="text-xs font-medium text-rose-700 dark:text-rose-300">Overdue</span>
                </div>
                <p className="text-lg font-bold tabular-nums text-rose-800 dark:text-rose-200">{taskStats.overdue}</p>
              </div>
            </div>

            {/* Progress Chart */}
            <div className="h-[190px] min-h-[190px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={180} minHeight={180}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={72}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {taskStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Overall Progress</span>
                <span className="text-xs font-bold tabular-nums text-slate-800 dark:text-white">{Math.round(taskStats.progress)}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-zinc-800 rounded-full h-1.5">
                <div
                  className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${taskStats.progress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {!selectedProject && (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold text-slate-800 mb-8">Overall Progress</h3>
            <div className="h-[250px] min-h-[250px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={180} minHeight={200}>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                  />
                  <Bar 
                    dataKey="progress" 
                    fill="#4f46e5" 
                    radius={[6, 6, 0, 0]} 
                    barSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-xs text-slate-500 font-medium mb-1">Upcoming Milestone</p>
                <p className="text-sm font-bold text-slate-800">Submit Design Doc</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-xs text-slate-500 font-medium mb-1">Time Left</p>
                <p className="text-sm font-bold text-rose-600">12 Days</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDashboard;
