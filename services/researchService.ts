import { SavedPaper } from '../types';

/**
 * Searches real academic publications using the free, CORS-enabled CrossRef API.
 * No API key or AI credits required.
 */
export async function searchAcademicPapers(query: string, rows = 10): Promise<SavedPaper[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `https://api.crossref.org/works?query=${encodeURIComponent(trimmed)}&rows=${rows}&select=DOI,title,author,published,container-title,URL`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Research API error (${response.status}). Please try again.`);
  }

  const data = await response.json();
  const items: any[] = data?.message?.items || [];

  return items
    .filter(item => Array.isArray(item.title) && item.title[0])
    .map((item, idx) => {
      const authors = Array.isArray(item.author)
        ? item.author
            .slice(0, 5)
            .map((a: any) => [a.given, a.family].filter(Boolean).join(' '))
            .filter(Boolean)
        : ['Unknown Author'];

      const dateParts = item.published?.['date-parts']?.[0];
      const year = Array.isArray(dateParts) && dateParts[0] ? String(dateParts[0]) : 'n.d.';
      const venue = Array.isArray(item['container-title']) && item['container-title'][0]
        ? String(item['container-title'][0])
        : 'Academic Publication';
      const doi = item.DOI ? String(item.DOI) : undefined;

      return {
        id: doi || `${Date.now()}-${idx}`,
        title: String(item.title[0]).replace(/\s+/g, ' ').trim(),
        authors,
        year,
        venue,
        doi,
        url: item.URL || (doi ? `https://doi.org/${doi}` : '#'),
      };
    });
}

/** Generates a clean BibTeX entry for a saved paper */
export function formatBibTeX(paper: SavedPaper): string {
  const firstAuthorLast = (paper.authors[0] || 'author')
    .split(' ')
    .slice(-1)[0]
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
  const key = `${firstAuthorLast}${paper.year !== 'n.d.' ? paper.year : 'nd'}`;
  const authorLine = paper.authors.join(' and ');

  return [
    `@article{${key},`,
    `  title={${paper.title}},`,
    `  author={${authorLine}},`,
    `  journal={${paper.venue}},`,
    `  year={${paper.year}},`,
    paper.doi ? `  doi={${paper.doi}},` : null,
    `  url={${paper.url}}`,
    `}`,
  ]
    .filter(Boolean)
    .join('\n');
}

const getPapersKey = (projectId: string) => `ppp_papers_${projectId}`;

export function loadSavedPapers(projectId: string): SavedPaper[] {
  try {
    const raw = localStorage.getItem(getPapersKey(projectId));
    return raw ? (JSON.parse(raw) as SavedPaper[]) : [];
  } catch {
    return [];
  }
}

export function persistSavedPapers(projectId: string, papers: SavedPaper[]): void {
  try {
    localStorage.setItem(getPapersKey(projectId), JSON.stringify(papers));
  } catch {
    // Ignore storage quota errors
  }
}
