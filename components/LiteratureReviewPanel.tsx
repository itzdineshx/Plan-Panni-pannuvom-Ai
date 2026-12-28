import React, { useEffect, useState } from 'react';
import {
  Search,
  BookMarked,
  ExternalLink,
  BookmarkPlus,
  Trash2,
  Copy,
  Loader2,
  Download,
  AlertTriangle
} from 'lucide-react';
import { Project, SavedPaper } from '../types';
import {
  searchAcademicPapers,
  formatBibTeX,
  loadSavedPapers,
  persistSavedPapers,
} from '../services/researchService';
import { toast } from '../services/toastService';

interface Props {
  project: Project;
}

const LiteratureReviewPanel: React.FC<Props> = ({ project }) => {
  const [query, setQuery] = useState(project.title);
  const [results, setResults] = useState<SavedPaper[]>([]);
  const [saved, setSaved] = useState<SavedPaper[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'search' | 'saved'>('search');

  useEffect(() => {
    setSaved(loadSavedPapers(project.id));
    setQuery(project.title);
    setResults([]);
    setError(null);
  }, [project.id]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const papers = await searchAcademicPapers(query, 10);
      setResults(papers);
      if (papers.length === 0) {
        toast.info('No publications matched that query.');
      }
    } catch (err: any) {
      setError(err?.message || 'Could not reach CrossRef research API.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (paper: SavedPaper) => {
    if (saved.some(p => p.id === paper.id)) {
      toast.info('Paper is already in your reading list.');
      return;
    }
    const next = [paper, ...saved];
    setSaved(next);
    persistSavedPapers(project.id, next);
    toast.success('Saved paper to Literature Review');
  };

  const handleRemove = (id: string) => {
    const next = saved.filter(p => p.id !== id);
    setSaved(next);
    persistSavedPapers(project.id, next);
    toast.info('Removed paper from reading list');
  };

  const handleCopyBibTeX = async (paper: SavedPaper) => {
    try {
      await navigator.clipboard.writeText(formatBibTeX(paper));
      toast.success('Copied BibTeX citation');
    } catch {
      toast.error('Could not copy citation');
    }
  };

  const handleDownloadAllBibTeX = () => {
    if (saved.length === 0) return;
    const content = saved.map(formatBibTeX).join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.replace(/\s+/g, '_')}_references.bib`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported .bib references file');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <BookMarked className="text-indigo-600 dark:text-indigo-400" size={20} />
            Literature Review & Citations
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Search live peer-reviewed papers via CrossRef (free, zero AI credits) and export BibTeX references.
          </p>
        </div>
        <div className="flex bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setTab('search')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              tab === 'search' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-zinc-300'
            }`}
          >
            Live Search
          </button>
          <button
            onClick={() => setTab('saved')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              tab === 'saved' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-zinc-300'
            }`}
          >
            Saved ({saved.length})
          </button>
        </div>
      </div>

      {tab === 'search' && (
        <>
          <form onSubmit={handleSearch} className="flex gap-2.5">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search IEEE / CrossRef papers (e.g., smart campus energy IoT machine learning)"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60 shrink-0"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
              Search
            </button>
          </form>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          {results.length === 0 && !loading && !error && (
            <div className="bg-white dark:bg-gray-800 border border-dashed border-slate-300 dark:border-gray-700 rounded-3xl p-12 text-center">
              <p className="text-sm text-slate-500 dark:text-gray-400">
                Click <strong>Search</strong> to fetch real academic papers related to your project topic.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {results.map(paper => {
              const isSaved = saved.some(p => p.id === paper.id);
              return (
                <div
                  key={paper.id}
                  className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <h4 className="font-bold text-slate-900 dark:text-white leading-snug">{paper.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400">
                      {paper.authors.join(', ')} • <span className="font-semibold">{paper.year}</span> • {paper.venue}
                    </p>
                    {paper.doi && (
                      <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">DOI: {paper.doi}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      onClick={() => handleCopyBibTeX(paper)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-gray-600 text-xs font-semibold text-slate-600 dark:text-gray-200 hover:border-indigo-300 flex items-center gap-1"
                    >
                      <Copy size={13} /> BibTeX
                    </button>
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-gray-600 text-xs font-semibold text-slate-600 dark:text-gray-200 hover:border-indigo-300 flex items-center gap-1"
                    >
                      <ExternalLink size={13} /> Open
                    </a>
                    <button
                      onClick={() => handleSave(paper)}
                      disabled={isSaved}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                        isSaved
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      <BookmarkPlus size={13} /> {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'saved' && (
        <div className="space-y-4">
          {saved.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={handleDownloadAllBibTeX}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-2"
              >
                <Download size={14} /> Export All (.bib)
              </button>
            </div>
          )}
          {saved.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 border border-dashed border-slate-300 dark:border-gray-700 rounded-3xl p-12 text-center">
              <p className="text-sm text-slate-500 dark:text-gray-400">
                No saved papers yet. Switch to <strong>Live Search</strong> to save references for your literature survey.
              </p>
            </div>
          ) : (
            saved.map(paper => (
              <div
                key={paper.id}
                className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <h4 className="font-bold text-slate-900 dark:text-white leading-snug">{paper.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-gray-400">
                    {paper.authors.join(', ')} • <span className="font-semibold">{paper.year}</span> • {paper.venue}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleCopyBibTeX(paper)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-gray-600 text-xs font-semibold text-slate-600 dark:text-gray-200 hover:border-indigo-300 flex items-center gap-1"
                  >
                    <Copy size={13} /> BibTeX
                  </button>
                  <button
                    onClick={() => handleRemove(paper.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    aria-label="Remove saved paper"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default LiteratureReviewPanel;
