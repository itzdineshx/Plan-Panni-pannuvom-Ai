
import React, { useState, useRef, useEffect } from 'react';
import { AppUser, FileAttachment, Project } from '../types';
import { 
  Download, 
  Copy, 
  FileText, 
  Settings, 
  Maximize2,
  FileCheck,
  Type,
  Paperclip,
  Trash2,
  Pencil,
  Eye,
  Check
} from 'lucide-react';
import { uploadFile, getAttachmentIcon, formatBytes } from '../services/fileUploadService';
import { exportProjectDocumentationPDF } from '../services/exportService';
import { toast } from '../services/toastService';

// ── Structured document renderer ────────────────────────────────────────────
// Parses the strict academic formatting and renders with proper visual hierarchy

const FormattedDocContent: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return <p className="text-slate-400 italic">No content generated yet.</p>;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '') {
      elements.push(<div key={i} className="h-3" />);
      continue;
    }

    // Section labels like "BACKGROUND:", "PROBLEM STATEMENT:", "EXPECTED RESULTS:", etc.
    if (/^[A-Z][A-Z &/]+:/.test(trimmed) && !trimmed.startsWith('- ') && !trimmed.startsWith('FR')) {
      const colonIdx = trimmed.indexOf(':');
      const label = trimmed.slice(0, colonIdx);
      const rest = trimmed.slice(colonIdx + 1).trim();

      elements.push(
        <div key={i} className="mt-6 mb-2">
          <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border border-indigo-100">
            {label}
          </span>
          {rest && <p className="mt-2 text-slate-700 leading-relaxed">{rest}</p>}
        </div>
      );
      continue;
    }

    // Top-level numbered headings: "1. Introduction", "2. Problem Definition"
    if (/^\d+\.\s+[A-Z]/.test(trimmed) && !/^\d+\.\d+/.test(trimmed)) {
      elements.push(
        <h3 key={i} className="text-xl font-bold text-slate-900 mt-8 mb-3 pb-2 border-b border-slate-100">
          {trimmed}
        </h3>
      );
      continue;
    }

    // Sub-numbered headings: "1.1 Purpose", "2.1 Existing System", "4.2 Scalability"
    if (/^\d+\.\d+\s+/.test(trimmed)) {
      elements.push(
        <h4 key={i} className="text-base font-semibold text-slate-800 mt-5 mb-2 ml-2">
          {trimmed}
        </h4>
      );
      continue;
    }

    // Functional requirement lines: "- FR1:", "- FR2:", or standalone "FR1:"
    if (/^-?\s*FR\d+:/.test(trimmed)) {
      const label = trimmed.match(/FR\d+/)?.[0] || '';
      const rest = trimmed.replace(/^-?\s*FR\d+:\s*/, '');
      elements.push(
        <div key={i} className="flex gap-3 ml-4 my-1.5">
          <span className="shrink-0 bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded border border-rose-100 mt-0.5">{label}</span>
          <span className="text-slate-700">{rest}</span>
        </div>
      );
      continue;
    }

    // Arrow-notation data flow: "- Step 1 →", "Step 2 →"
    if (/^-?\s*Step\s+\d+\s*→/i.test(trimmed)) {
      const rest = trimmed.replace(/^-?\s*/, '');
      elements.push(
        <div key={i} className="flex items-start gap-3 ml-4 my-1.5 bg-blue-50/50 border border-blue-100 rounded-lg px-3 py-2">
          <span className="text-blue-500 mt-0.5 shrink-0">→</span>
          <span className="text-slate-700 text-sm">{rest}</span>
        </div>
      );
      continue;
    }

    // Bullet points: "- item"
    if (/^-\s+/.test(trimmed)) {
      elements.push(
        <div key={i} className="flex items-start gap-2.5 ml-4 my-1">
          <span className="text-indigo-400 mt-1.5 shrink-0 text-[6px]">●</span>
          <span className="text-slate-700">{trimmed.slice(2)}</span>
        </div>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={i} className="text-slate-700 leading-relaxed my-1">{trimmed}</p>
    );
  }

  return <>{elements}</>;
};

interface Props {
  project: Project;
  onUpdateProject: (project: Project) => void;
  currentUser: AppUser;
}

const DocumentationEditor: React.FC<Props> = ({ project, onUpdateProject, currentUser }) => {
  const [activeTab, setActiveTab] = useState<'abstract' | 'prd' | 'dd'>('abstract');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [attachments, setAttachments] = useState<FileAttachment[]>(project.documentationAttachments || []);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAttachments(project.documentationAttachments || []);
    setIsEditing(false);
  }, [project.id]);

  const content = {
    abstract: project.abstract,
    prd: project.prd,
    dd: project.designDoc
  };

  const handleContentChange = (value: string) => {
    const field = activeTab === 'abstract' ? 'abstract' : activeTab === 'prd' ? 'prd' : 'designDoc';
    onUpdateProject({
      ...project,
      [field]: value,
    });
  };

  const handleExport = () => {
    exportProjectDocumentationPDF(project, activeTab);
    toast.success(`Exported ${activeTab.toUpperCase()} as PDF`);
  };

  const handleExportAll = () => {
    exportProjectDocumentationPDF(project, 'all');
    toast.success('Exported complete project documentation PDF');
  };

  const handleCopy = async () => {
    const text = content[activeTab] || '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Copied documentation to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  const handleAttachFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: FileAttachment[] = [];
      for (let i = 0; i < files.length; i++) {
        const att = await uploadFile(files[i], currentUser.fullName);
        uploaded.push(att);
      }
      const updated = [...attachments, ...uploaded];
      setAttachments(updated);
      onUpdateProject({
        ...project,
        documentationAttachments: updated,
      });
      toast.success(`Attached ${uploaded.length} file${uploaded.length > 1 ? 's' : ''}`);
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    const updated = attachments.filter(att => att.id !== attachmentId);
    setAttachments(updated);
    onUpdateProject({
      ...project,
      documentationAttachments: updated,
    });
  };

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex bg-white dark:bg-zinc-900 p-1 rounded-xl border border-slate-200 dark:border-zinc-800 w-fit">
          {[
            { id: 'abstract', label: 'Abstract', icon: Type },
            { id: 'prd', label: 'PRD', icon: FileCheck },
            { id: 'dd', label: 'Design Doc', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setIsEditing(prev => !prev);
              if (isEditing) toast.success('Changes auto-saved');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isEditing
                ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700 hover:border-indigo-400'
            }`}
          >
            {isEditing ? <Eye size={14} /> : <Pencil size={14} />}
            {isEditing ? 'Done Editing' : 'Edit'}
          </button>
          <button
            onClick={handleCopy}
            className="p-1.5 text-slate-500 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-900 rounded-lg transition-all border border-slate-200 dark:border-zinc-800"
            aria-label="Copy documentation"
            title="Copy current tab"
          >
            {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 bg-slate-800 dark:bg-zinc-800 text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs hover:bg-slate-900 transition-all"
          >
            <Download size={14} /> Export PDF
          </button>
          <button
            onClick={handleExportAll}
            className="hidden sm:flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs hover:bg-indigo-700 transition-all"
          >
            <Download size={14} /> Full Report
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
            <FileText size={13} />
            {isEditing ? 'Live Editing (Auto-saved)' : 'Formatted Preview'}
          </div>
          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
            {(content[activeTab] || '').split(/\s+/).filter(Boolean).length} words
          </span>
        </div>
        <div className="flex-1 p-5 md:p-6 overflow-y-auto text-sm leading-relaxed text-slate-700 dark:text-zinc-200 font-sans">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 pb-3 border-b border-slate-100 dark:border-zinc-800">
            {activeTab === 'abstract' && 'Academic Abstract'}
            {activeTab === 'prd' && 'Product Requirements Document'}
            {activeTab === 'dd' && 'System Design Document'}
          </h2>
          {isEditing ? (
            <textarea
              value={content[activeTab] || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start writing or refine your AI-generated documentation..."
              className="w-full min-h-[380px] p-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 text-xs leading-relaxed font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-y"
            />
          ) : (
            <FormattedDocContent text={content[activeTab] || ''} />
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-200">
            <Paperclip size={14} /> Documentation Attachments
          </div>
          <div>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt,.xlsx,.pptx"
              className="hidden"
              aria-label="Upload documentation attachments"
              onChange={e => handleAttachFiles(e.target.files)}
            />
            <button
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Attach Files'}
            </button>
          </div>
        </div>
        {attachments.length === 0 ? (
          <p className="text-xs text-slate-400">No attachments yet. Add reference files, diagrams, or notes.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {attachments.map(att => (
              <div
                key={att.id}
                className="flex items-center gap-2 border border-slate-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs"
              >
                <span className={`text-[11px] px-1.5 py-0.5 rounded ${getAttachmentIcon(att.type).color}`}>
                  {getAttachmentIcon(att.type).emoji}
                </span>
                <a
                  href={att.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-700 dark:text-zinc-200 font-medium hover:text-indigo-600"
                >
                  {att.name}
                </a>
                <span className="text-[11px] text-slate-400">{formatBytes(att.size)}</span>
                <button
                  onClick={() => handleRemoveAttachment(att.id)}
                  className="text-slate-400 hover:text-rose-500"
                  title="Remove"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentationEditor;
