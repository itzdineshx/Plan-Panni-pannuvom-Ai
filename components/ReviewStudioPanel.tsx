import React, { useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  AlertCircle,
  CalendarRange,
  Presentation,
  ArrowRight,
  Flame
} from 'lucide-react';
import { AppView, Project } from '../types';
import { optimizeSchedule } from '../services/taskBreakdownService';
import { loadSavedPapers } from '../services/researchService';
import { toast } from '../services/toastService';

interface Props {
  project: Project;
  teamMembers: string[];
  onNavigate: (view: AppView) => void;
}

interface RubricCriterion {
  label: string;
  score: number;
  max: number;
  detail: string;
  target: AppView;
}

function downloadSlideDeckMarkdown(project: Project): void {
  const slides = [
    `# ${project.title}\n\n> Status: ${project.status.toUpperCase()}`,
    `## 1. Problem Statement\n${project.problemStatement || 'N/A'}`,
    `## 2. Innovation Angle\n${project.innovationAngle || 'N/A'}`,
    `## 3. Proposed Solution\n${project.solutionIdea || 'N/A'}`,
    `## 4. Tech Stack\n${(project.techStack || []).map(t => `- **${t.name}** (${t.role}): ${t.description}`).join('\n') || '- TBD'}`,
    `## 5. Core Algorithms\n${(project.algorithms || []).map(a => `- **${a.name}**: ${a.description}`).join('\n') || '- TBD'}`,
    `## 6. Roadmap & Milestones\n${(project.roadmap || []).map(m => `- **${m.phase} — ${m.title}** (${m.duration}): ${m.description}`).join('\n') || '- TBD'}`,
    `## 7. Task Execution Summary\n- Total Tasks: ${project.tasks?.length || 0}\n- Completed: ${project.tasks?.filter(t => t.status === 'done').length || 0}`,
    `## 8. Abstract Summary\n${project.abstract || 'Draft pending.'}`,
  ].join('\n\n---\n\n');

  const blob = new Blob([slides], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.title.replace(/\s+/g, '_')}_review_deck.md`;
  a.click();
  URL.revokeObjectURL(url);
}

const ReviewStudioPanel: React.FC<Props> = ({ project, teamMembers, onNavigate }) => {
  const savedPapersCount = useMemo(() => loadSavedPapers(project.id).length, [project.id]);
  const hasVivaCache = Boolean(localStorage.getItem(`ppp_viva_${project.id}`));

  const rubric = useMemo<RubricCriterion[]>(() => {
    const docsCount = [project.abstract, project.prd, project.designDoc].filter(d => d && d.trim().length > 0).length;
    const totalTasks = project.tasks?.length || 0;
    const doneTasks = project.tasks?.filter(t => t.status === 'done').length || 0;
    const taskPct = totalTasks > 0 ? doneTasks / totalTasks : 0;

    return [
      {
        label: 'Problem & Innovation Clarity',
        score: (project.problemStatement?.trim() ? 10 : 0) + (project.innovationAngle?.trim() ? 5 : 0) + (project.solutionIdea?.trim() ? 5 : 0),
        max: 20,
        detail: 'Problem statement, innovation angle & solution defined',
        target: 'dashboard',
      },
      {
        label: 'Documentation Completeness',
        score: Math.round((docsCount / 3) * 25),
        max: 25,
        detail: `${docsCount}/3 academic documents drafted (Abstract, PRD, SDD)`,
        target: 'docs',
      },
      {
        label: 'Technical Blueprint',
        score: Math.min(20, (project.techStack?.length ? 8 : 0) + (project.algorithms?.length ? 6 : 0) + (project.roadmap?.length ? 6 : 0)),
        max: 20,
        detail: `${project.techStack?.length || 0} stack items • ${project.algorithms?.length || 0} algorithms • ${project.roadmap?.length || 0} phases`,
        target: 'guidance',
      },
      {
        label: 'Execution & Literature Survey',
        score: Math.min(20, Math.round(taskPct * 12) + Math.min(8, savedPapersCount * 2)),
        max: 20,
        detail: `${doneTasks}/${totalTasks} tasks done • ${savedPapersCount} cited papers saved`,
        target: savedPapersCount < 2 ? 'literature' : 'tasks',
      },
      {
        label: 'Viva Defense Readiness',
        score: hasVivaCache ? 15 : 0,
        max: 15,
        detail: hasVivaCache ? 'AI viva Q&A set generated and cached' : 'Generate viva questions to practice defense',
        target: 'viva',
      },
    ];
  }, [project, savedPapersCount, hasVivaCache]);

  const totalScore = rubric.reduce((sum, c) => sum + c.score, 0);
  const schedule = useMemo(() => {
    const members = teamMembers.length > 0 ? teamMembers : ['Owner'];
    return optimizeSchedule(project.tasks || [], members);
  }, [project.tasks, teamMembers]);

  const maxSpanDays = Math.max(schedule.criticalPathLength, 1);
  const startBase = useMemo(() => {
    const first = schedule.slots.reduce((min, s) => (s.startDate < min ? s.startDate : min), schedule.slots[0]?.startDate || new Date().toISOString().split('T')[0]);
    return new Date(first).getTime();
  }, [schedule.slots]);

  const diffDays = (iso: string) => Math.max(0, Math.round((new Date(iso).getTime() - startBase) / 86_400_000));

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="text-indigo-600 dark:text-indigo-400" size={20} />
            Review Studio & CPM Timeline
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Live rubric readiness score, interactive critical-path Gantt timeline, and one-click slide deck outline.
          </p>
        </div>
        <button
          onClick={() => {
            downloadSlideDeckMarkdown(project);
            toast.success('Exported Review Slide Deck (.md)');
          }}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
        >
          <Presentation size={14} /> Export Review Deck
        </button>
      </div>

      {/* Readiness Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Overall Readiness</p>
          <div className={`text-4xl font-bold tabular-nums mb-1.5 ${
            totalScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' : totalScore >= 50 ? 'text-amber-500' : 'text-rose-500'
          }`}>
            {totalScore}
            <span className="text-lg text-slate-400 font-semibold">/100</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {totalScore >= 80
              ? 'Ready for faculty review & viva defense!'
              : totalScore >= 50
                ? 'Good progress — close the remaining gaps below.'
                : 'Early stage — complete docs, tasks, and viva prep.'}
          </p>
          <div className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-full mt-4 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                totalScore >= 80 ? 'bg-emerald-500' : totalScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${totalScore}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 space-y-2.5">
          {rubric.map(item => {
            const complete = item.score >= item.max;
            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-zinc-950/60 border border-slate-200/60 dark:border-zinc-800"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {complete ? (
                    <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="text-amber-500 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-white">{item.label}</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{item.detail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-zinc-200">
                    {item.score}/{item.max}
                  </span>
                  {!complete && (
                    <button
                      onClick={() => onNavigate(item.target)}
                      className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                    >
                      Improve <ArrowRight size={11} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive CPM Gantt Timeline */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarRange size={17} className="text-indigo-600 dark:text-indigo-400" />
              Interactive CPM Gantt Timeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Critical path span: <strong>{schedule.criticalPathLength} day(s)</strong> • Total remaining effort: <strong>{schedule.totalEstimatedHours} hrs</strong>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-500 inline-block" /> Critical Path
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-indigo-500 inline-block" /> Standard Task
            </span>
          </div>
        </div>

        {schedule.slots.length === 0 ? (
          <div className="border border-dashed border-slate-300 dark:border-gray-700 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-gray-400">
            No pending tasks to schedule yet. Add tasks in <strong>Task Manager</strong> to generate a live Gantt timeline.
          </div>
        ) : (
          <div className="space-y-3 overflow-x-auto">
            {schedule.slots.map(slot => {
              const task = project.tasks.find(t => t.id === slot.taskId);
              if (!task) return null;
              const startOffset = diffDays(slot.startDate);
              const duration = Math.max(1, diffDays(slot.endDate) - startOffset);
              const leftPct = Math.min(95, (startOffset / maxSpanDays) * 100);
              const widthPct = Math.max(8, Math.min(100 - leftPct, (duration / maxSpanDays) * 100));

              return (
                <div key={slot.taskId} className="min-w-[520px] grid grid-cols-12 items-center gap-3">
                  <div className="col-span-4 min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate flex items-center gap-1">
                      {slot.isCriticalPath && <Flame size={12} className="text-rose-500 shrink-0" />}
                      {task.title}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {slot.assignee} • {task.estimatedHours}h
                    </p>
                  </div>
                  <div className="col-span-8 relative h-7 bg-slate-100 dark:bg-gray-900 rounded-lg overflow-hidden">
                    <div
                      className={`absolute top-1 bottom-1 rounded-md flex items-center px-2 text-[10px] font-bold text-white whitespace-nowrap overflow-hidden ${
                        slot.isCriticalPath ? 'bg-rose-500' : 'bg-indigo-500'
                      }`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      title={`${slot.startDate} → ${slot.endDate}`}
                    >
                      {slot.startDate.slice(5)} → {slot.endDate.slice(5)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewStudioPanel;
