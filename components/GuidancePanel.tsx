
import React from 'react';
import { Project } from '../types';
import { 
  Code2, 
  Binary, 
  Map, 
  Database, 
  Network,
  Cpu,
  Layers,
  ExternalLink,
  BookOpen,
  ArrowRight,
  Info,
  Globe,
  Youtube,
  FileText,
  Workflow,
  ShieldCheck,
  Server
} from 'lucide-react';

interface Props {
  project: Project;
}

const GuidancePanel: React.FC<Props> = ({ project }) => {
  const getResourceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'tutorial': return <Youtube size={16} className="text-rose-500" />;
      case 'paper': return <FileText size={16} className="text-indigo-500" />;
      case 'documentation': return <BookOpen size={16} className="text-emerald-500" />;
      default: return <Globe size={16} className="text-slate-500" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
      {/* Dynamic Header */}
      <div className="bg-white dark:bg-zinc-900 p-5 md:p-6 rounded-2xl border border-slate-200/80 dark:border-zinc-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4">
          <div className="bg-indigo-600 p-3.5 rounded-xl text-white flex-shrink-0 w-fit">
            <Workflow size={26} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-semibold text-slate-900 dark:text-white mb-1">{project.title}</h2>
            <p className="text-slate-500 dark:text-zinc-400 leading-relaxed max-w-3xl text-xs md:text-sm">
              Technical blueprint covering architecture, data engineering, and core algorithms optimized for <span className="font-semibold text-slate-700 dark:text-zinc-200">Final Year Implementation</span>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sidebar (4/12) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Tech Stack Components */}
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="bg-indigo-50 dark:bg-indigo-950/60 p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400"><Code2 size={18} /></div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-white">Tech Stack</h3>
            </div>
            <div className="space-y-2.5">
              {project.techStack.map((tech, i) => (
                <div key={i} className="p-3.5 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl hover:border-indigo-300 dark:hover:border-indigo-500 transition-all">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">{tech.name}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-2 py-0.5 rounded-md">{tech.role}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{tech.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Datasets & Sources */}
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="bg-rose-50 dark:bg-rose-950/60 p-1.5 rounded-lg text-rose-600 dark:text-rose-400"><Database size={18} /></div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-white">Data Engineering</h3>
            </div>
            <div className="space-y-2.5">
              {project.datasets?.map((ds, i) => (
                <div key={i} className="p-3.5 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl">
                  <h4 className="text-xs font-semibold text-slate-800 dark:text-white mb-1">{ds.name}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mb-2 line-clamp-2">{ds.description}</p>
                  <a 
                    href={ds.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400 hover:underline uppercase tracking-wider"
                  >
                    <ExternalLink size={11} /> Source: {ds.source}
                  </a>
                </div>
              ))}
              {!project.datasets?.length && (
                <div className="p-3 bg-slate-50 dark:bg-zinc-950/60 rounded-xl text-xs text-slate-400 italic">No specific datasets identified. Consider generating synthetic data or using web scraping.</div>
              )}
            </div>
          </div>

          {/* Resources */}
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/60 p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400"><BookOpen size={18} /></div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-white">Learning Hub</h3>
            </div>
            <div className="space-y-2.5">
              {project.learningResources?.map((resource, i) => (
                <a 
                  key={i}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col p-3.5 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl hover:border-emerald-400 transition-all group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    {getResourceIcon(resource.type)}
                    <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-1">{resource.title}</span>
                    <ExternalLink size={11} className="ml-auto text-slate-300 group-hover:text-emerald-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{resource.description}</p>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Main Content (8/12) */}
        <div className="lg:col-span-8 space-y-5">
          
          {/* Architecture Section */}
          <div className="bg-white dark:bg-zinc-900 p-5 md:p-6 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="bg-indigo-50 dark:bg-indigo-950/60 p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400"><Layers size={18} /></div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-white">System Architecture</h3>
            </div>
            <div className="p-4 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl text-slate-600 dark:text-zinc-300 text-xs md:text-sm leading-relaxed whitespace-pre-wrap font-sans border-l-4 border-l-indigo-600">
              {project.implementationStrategy || 'System architecture is modular. Please refer to the design documents for detailed flow diagrams.'}
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl flex items-center gap-2.5">
                <div className="bg-blue-50 dark:bg-blue-950/60 p-1.5 rounded-lg text-blue-600 dark:text-blue-400"><Globe size={15} /></div>
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200 uppercase">Frontend</span>
              </div>
              <div className="p-3 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl flex items-center gap-2.5">
                <div className="bg-purple-50 dark:bg-purple-950/60 p-1.5 rounded-lg text-purple-600 dark:text-purple-400"><Server size={15} /></div>
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200 uppercase">Backend</span>
              </div>
              <div className="p-3 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl flex items-center gap-2.5">
                <div className="bg-emerald-50 dark:bg-emerald-950/60 p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400"><ShieldCheck size={15} /></div>
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200 uppercase">Security</span>
              </div>
            </div>
          </div>

          {/* Algorithms Deep Dive */}
          <div className="bg-white dark:bg-zinc-900 p-5 md:p-6 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="bg-rose-50 dark:bg-rose-950/60 p-1.5 rounded-lg text-rose-600 dark:text-rose-400"><Binary size={18} /></div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-white">Core Algorithms & Logic</h3>
            </div>
            <div className="space-y-3">
              {project.algorithms.map((algo, i) => (
                <div key={i} className="p-4 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl hover:border-rose-300 dark:hover:border-rose-500 transition-all">
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                     <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 flex items-center justify-center text-[11px] font-bold">{i+1}</span>
                     {algo.name}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Theoretical Overview</h5>
                      <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{algo.description}</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800 rounded-lg">
                      <h5 className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Code2 size={11}/> Implementation Logic</h5>
                      <p className="text-[11px] text-slate-600 dark:text-zinc-300 font-mono leading-relaxed">{algo.implementationLogic}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap */}
          <div className="bg-white dark:bg-zinc-900 p-5 md:p-6 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="bg-amber-50 dark:bg-amber-950/60 p-1.5 rounded-lg text-amber-600 dark:text-amber-400"><Map size={18} /></div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-white">Development Roadmap</h3>
            </div>
            
            <div className="relative space-y-4 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-zinc-800">
              {project.roadmap.map((milestone, i) => (
                <div key={i} className="relative pl-10 group">
                  <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border-2 border-slate-200 dark:border-zinc-700 flex items-center justify-center z-10 group-hover:border-indigo-500 transition-colors">
                    <span className="text-[11px] font-bold text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{i + 1}</span>
                  </div>
                  <div className="p-4 bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 rounded-xl group-hover:border-indigo-300 dark:group-hover:border-indigo-500 transition-all">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{milestone.phase}</span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-zinc-800">{milestone.duration}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-1">{milestone.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default GuidancePanel;
