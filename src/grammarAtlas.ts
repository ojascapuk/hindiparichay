import atlasJson from './generated/grammarAtlas.json' with { type: 'json' };
import type { BilingualText } from './text.js';

export type GrammarLayer = 'system' | 'area' | 'topic' | 'rule' | 'example';

export interface GrammarNode {
  id: string;
  layer: GrammarLayer;
  level: string;
  parentId: string | null;
  title: { hi?: string; en: string; ru: string };
  summary: BilingualText;
  lessonIds: string[];
  example?: {
    hi: string;
    latinApprox: string;
    cyrillicApprox: string;
    en: string;
    ru: string;
  };
}

export interface GrammarCrossLink {
  from: string;
  to: string;
  en: string;
  ru: string;
}

export const grammarRootId = atlasJson.rootId;
export const grammarNodes: readonly GrammarNode[] = atlasJson.nodes as GrammarNode[];
export const grammarLinks: readonly GrammarCrossLink[] = atlasJson.crossLinks as GrammarCrossLink[];
export const grammarById = new Map(grammarNodes.map((node) => [node.id, node]));

const childrenByParent = new Map<string | null, GrammarNode[]>();
for (const node of grammarNodes) {
  const list = childrenByParent.get(node.parentId) ?? [];
  list.push(node);
  childrenByParent.set(node.parentId, list);
}

export function grammarChildren(id: string): GrammarNode[] {
  return childrenByParent.get(id) ?? [];
}

export function grammarPath(id: string): GrammarNode[] {
  const path: GrammarNode[] = [];
  let current = grammarById.get(id);
  while (current) {
    path.unshift(current);
    current = current.parentId ? grammarById.get(current.parentId) : undefined;
  }
  return path;
}

export function grammarSearch(query: string): GrammarNode[] {
  const normalized = query.normalize('NFC').trim().toLowerCase();
  if (!normalized) return [];
  return grammarNodes.filter((node) => {
    const haystack = [
      node.title.hi ?? '',
      node.title.en,
      node.title.ru,
      node.summary.en,
      node.summary.ru,
      node.example?.hi ?? '',
      node.example?.latinApprox ?? '',
      node.example?.cyrillicApprox ?? '',
      node.example?.en ?? '',
      node.example?.ru ?? '',
    ]
      .join(' ')
      .normalize('NFC')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function relatedGrammar(id: string): GrammarCrossLink[] {
  return grammarLinks.filter(
    (link) =>
      grammarPath(link.from).some((n) => n.id === id) ||
      grammarPath(link.to).some((n) => n.id === id),
  );
}

export function grammarPositions(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, count);
    return {
      x: 500 + 270 * Math.cos(angle),
      y: 390 + 270 * Math.sin(angle),
      radius: 94,
    };
  });
}

export function visibleGrammarLinks(focusId: string) {
  const branch = (id: string) => {
    const path = grammarPath(id);
    const index = path.findIndex((node) => node.id === focusId);
    return index < 0 ? undefined : path[index + 1]?.id;
  };
  return grammarLinks.flatMap((link) => {
    const from = branch(link.from);
    const to = branch(link.to);
    return from && to && from !== to ? [{ ...link, branchFrom: from, branchTo: to }] : [];
  });
}
