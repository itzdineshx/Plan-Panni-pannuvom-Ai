
import React, { useState, useEffect, useRef } from 'react';
import { Project, VivaQuestion } from '../types';
import { 
  MessageCircle, 
  HelpCircle, 
  Lightbulb, 
  BookOpen, 
  RefreshCcw,
  Loader2,
  ChevronDown,
  ChevronUp,
  Database,
  RotateCcw,
  Trash2,
  Download,
  GraduationCap,
  CheckCircle2,
  Eye
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { exportVivaQuestionsPDF } from '../services/exportService';
import { toast } from '../services/toastService';

// LocalStorage-backed cache keyed by project id
const getVivaCacheKey = (projectId: string) => `ppp_viva_${projectId}`;

function readVivaCache(projectId: string): VivaQuestion[] | null {
  try {
    const raw = localStorage.getItem(getVivaCacheKey(projectId));
    return raw ? (JSON.parse(raw) as VivaQuestion[]) : null;
  } catch {
    return null;
  }
}

function writeVivaCache(projectId: string, questions: VivaQuestion[]): void {
  try {
    localStorage.setItem(getVivaCacheKey(projectId), JSON.stringify(questions));
  } catch {
    // Ignore storage quota errors
  }
}

function removeVivaCache(projectId: string): void {
  try {
    localStorage.removeItem(getVivaCacheKey(projectId));
  } catch {
    // Ignore storage errors
  }
}

interface Props {
  project: Project;
}

const VivaPrepPanel: React.FC<Props> = ({ project }) => {
  const [questions, setQuestions] = useState<VivaQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [quizStats, setQuizStats] = useState<Record<number, 'got' | 'review'>>({});
  const hasFetchedRef = useRef(false);

  const fetchQuestions = async (forceRegenerate = false) => {
    // Serve from localStorage cache unless explicitly regenerating
    if (!forceRegenerate) {
      const cached = readVivaCache(project.id);
      if (cached && cached.length > 0) {
        setQuestions(cached);
        setFromCache(true);
        setError(null);
        return;
      }
    }

    setLoading(true);
    setFromCache(false);
    setError(null);
    try {
      const q = await geminiService.generateVivaPrep(project);
      setQuestions(q);
      writeVivaCache(project.id, q);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to generate viva questions. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    setExpandedIndex(null);
    fetchQuestions(true);
  };

  const handleClearCache = () => {
    removeVivaCache(project.id);
    setQuestions([]);
    setFromCache(false);
    setError(null);
    setExpandedIndex(null);
  };

  useEffect(() => {
    hasFetchedRef.current = false;
  }, [project.id]);

  useEffect(() => {
    if (project && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchQuestions();
    }
  }, [project.id]);

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Viva Voce Preparation</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Master your project defense with AI-predicted questions.
            {fromCache && <span className="ml-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">(Loaded from saved cache)</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {questions.length > 0 && (
            <>
              <button
                onClick={() => {
                  setQuizMode(prev => !prev);
                  setQuizIndex(0);
                  setQuizRevealed(false);
                }}
                className={`flex items-center gap-1.5 font-semibold text-xs px-3 py-1.5 rounded-lg transition-all border ${
                  quizMode
                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    : 'text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                }`}
              >
                <GraduationCap size={14} />
                {quizMode ? 'Exit Quiz' : 'Mock Quiz'}
              </button>
              <button
                onClick={() => {
                  exportVivaQuestionsPDF(project.title, questions);
                  toast.success('Viva Q&A exported as PDF');
                }}
                className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-semibold text-xs px-3 py-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-all border border-indigo-200 dark:border-indigo-800"
                title="Export questions and answers to PDF"
              >
                <Download size={14} />
                Export PDF
              </button>
              <button
                onClick={handleRegenerate}
                disabled={loading}
                className="flex items-center gap-1.5 text-amber-600 font-semibold text-xs px-3 py-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-all border border-amber-200 dark:border-amber-800"
                title="Generate a fresh set of questions"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                Regenerate
              </button>
              <button
                onClick={handleClearCache}
                disabled={loading}
                className="flex items-center gap-1.5 text-rose-500 font-medium text-xs px-2.5 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all border border-rose-200 dark:border-rose-900"
                title="Clear cached questions"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-6 py-4 rounded-2xl flex items-center justify-between gap-4">
          <p className="text-sm font-medium">{error}</p>
          <button
            onClick={handleRegenerate}
            disabled={loading}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
          >
            <RefreshCcw size={14} /> Retry
          </button>
        </div>
      )}

      {loading && questions.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 p-12 rounded-2xl border border-slate-200 dark:border-zinc-800 flex flex-col items-center justify-center">
          <Loader2 size={32} className="text-indigo-600 animate-spin mb-3" />
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Analyzing project for potential questions...</p>
        </div>
      ) : quizMode && questions.length > 0 ? (
        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-[32px] p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-gray-400">
            <span>Question {quizIndex + 1} of {questions.length}</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              Confident: {Object.values(quizStats).filter(v => v === 'got').length} • Review: {Object.values(quizStats).filter(v => v === 'review').length}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${((quizIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {questions[quizIndex].question}
          </h3>
          {!quizRevealed ? (
            <button
              onClick={() => setQuizRevealed(true)}
              className="w-full py-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold text-sm border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center justify-center gap-2"
            >
              <Eye size={16} /> Reveal Suggested Answer
            </button>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-1">Simple Answer</p>
                <p className="text-sm text-slate-700 dark:text-gray-200">{questions[quizIndex].answerSimple}</p>
              </div>
              <div className="bg-indigo-50/70 dark:bg-indigo-950/30 p-5 rounded-2xl border border-indigo-200 dark:border-indigo-800">
                <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase mb-1">Advanced Academic Answer</p>
                <p className="text-sm text-slate-700 dark:text-gray-200">{questions[quizIndex].answerAdvanced}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    setQuizStats(prev => ({ ...prev, [quizIndex]: 'review' }));
                    setQuizRevealed(false);
                    setQuizIndex(prev => (prev + 1) % questions.length);
                  }}
                  className="py-3 rounded-xl border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 font-bold text-sm hover:bg-amber-50 dark:hover:bg-amber-950/30"
                >
                  Review Again
                </button>
                <button
                  onClick={() => {
                    setQuizStats(prev => ({ ...prev, [quizIndex]: 'got' }));
                    setQuizRevealed(false);
                    setQuizIndex(prev => (prev + 1) % questions.length);
                  }}
                  className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={16} /> Got It!
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {questions.map((q, idx) => (
            <div 
              key={idx}
              className={`bg-white dark:bg-zinc-900 rounded-2xl border transition-all overflow-hidden ${
                expandedIndex === idx ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200/80 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
              }`}
            >
              <button 
                onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                className="w-full text-left p-4 flex items-start gap-3"
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${expandedIndex === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400'}`}>
                  <HelpCircle size={16} />
                </div>
                <div className="flex-1 pt-0.5">
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white leading-snug">{q.question}</h4>
                </div>
                <div className="pt-0.5 text-slate-400">
                  {expandedIndex === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {expandedIndex === idx && (
                <div className="px-4 pb-5 space-y-3 animate-in slide-in-from-top-2 duration-200">
                  <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-900">
                    <div className="flex items-center gap-1.5 mb-1.5 text-emerald-700 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                      <Lightbulb size={13} /> Simple Explanation
                    </div>
                    <p className="text-xs md:text-sm text-slate-700 dark:text-zinc-200 leading-relaxed italic">"{q.answerSimple}"</p>
                  </div>

                  <div className="bg-indigo-50/70 dark:bg-indigo-950/30 p-4 rounded-xl border border-indigo-200/80 dark:border-indigo-900">
                    <div className="flex items-center gap-1.5 mb-1.5 text-indigo-700 dark:text-indigo-400 font-semibold text-xs uppercase tracking-wider">
                      <BookOpen size={13} /> Advanced Justification
                    </div>
                    <p className="text-xs md:text-sm text-slate-700 dark:text-zinc-200 leading-relaxed font-medium">{q.answerAdvanced}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VivaPrepPanel;
