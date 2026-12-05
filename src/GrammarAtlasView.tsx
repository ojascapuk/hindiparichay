import { useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Home,
  Layers,
  List,
  Maximize2,
  Network,
  Search,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import {
  grammarById,
  grammarChildren,
  grammarNodes,
  grammarPath,
  grammarPositions,
  grammarRootId,
  grammarSearch,
  relatedGrammar,
  visibleGrammarLinks,
} from './grammarAtlas.js';
import type { SupportLang } from './text.js';

const kinds = {
  system: 'Whole system',
  area: 'Grammar area',
  topic: 'Topic',
  rule: 'Rule and pattern',
  example: 'Example',
};

const palette = [
  'var(--green)',
  'var(--orange)',
  'var(--blue)',
  'var(--purple)',
  'var(--rose)',
  'var(--green)',
  'var(--orange)',
  'var(--blue)',
];

const roots = grammarChildren(grammarRootId);

function colour(id: string) {
  return palette[
    Math.max(
      0,
      roots.findIndex((node) => grammarPath(id).some((p) => p.id === node.id)),
    )
  ];
}

function wrapLabel(label: string): string[] {
  const lines: string[] = [];
  for (const word of label.split(' ')) {
    if (!lines.length || `${lines[lines.length - 1]} ${word}`.length > 17) lines.push(word);
    else lines[lines.length - 1] += ` ${word}`;
  }
  return lines;
}

function BranchPreview({
  id,
  x,
  y,
  radius,
  depth,
}: {
  id: string;
  x: number;
  y: number;
  radius: number;
  depth: number;
}) {
  if (!depth) return null;
  const children = grammarChildren(id);
  return (
    <g aria-hidden="true" className="atlas-preview">
      {children.map((child, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, children.length);
        const cx = x + radius * 0.88 * Math.cos(angle);
        const cy = y + radius * 0.88 * Math.sin(angle);
        const r = radius * 0.1;
        return (
          <g key={child.id}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="var(--surface)"
              stroke={colour(child.id)}
              strokeOpacity=".65"
            />
            <BranchPreview id={child.id} x={cx} y={cy} radius={r} depth={depth - 1} />
          </g>
        );
      })}
    </g>
  );
}

export function GrammarAtlas({
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onCourse,
  onStop,
}: {
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onCourse: (id: string) => void;
  onStop: () => void;
}) {
  const [focusId, setFocusId] = useState(grammarRootId);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'graph' | 'outline'>('graph');
  const [depth, setDepth] = useState(2);
  const [connections, setConnections] = useState(true);
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [allRelations, setAllRelations] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{
    pointer: number;
    x: number;
    y: number;
    originX: number;
    originY: number;
  } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const uid = useId().replaceAll(':', '');

  const node = grammarById.get(focusId)!;
  const path = grammarPath(focusId);
  const children = grammarChildren(focusId);
  const positions = grammarPositions(children.length);
  const related = useMemo(() => relatedGrammar(focusId), [focusId]);
  const result = useMemo(() => grammarSearch(query), [query]);
  const graphEdges = visibleGrammarLinks(focusId);

  const rule = node.layer === 'rule' ? node : path.find((n) => n.layer === 'rule');
  const example =
    node.layer === 'example'
      ? node
      : rule
        ? grammarChildren(rule.id).find((n) => n.layer === 'example')
        : undefined;

  const nodeLabel = (n: typeof node) =>
    supportLang === 'ru' ? n.title.ru : n.title.en;

  const navigate = (id: string) => {
    onStop();
    setFocusId(id);
    setQuery('');
    setCamera({ x: 0, y: 0, zoom: 1 });
    setAllRelations(false);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };

  const zoom = (delta: number) =>
    setCamera((current) => ({
      ...current,
      zoom: Math.max(0.65, Math.min(3, Math.round((current.zoom + delta) * 100) / 100)),
    }));

  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (!drag.current || drag.current.pointer !== event.pointerId || !svg.current) return;
    const matrix = svg.current.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    setCamera((current) => ({
      ...current,
      x: drag.current!.originX + point.x - drag.current!.x,
      y: drag.current!.originY + point.y - drag.current!.y,
    }));
  };

  const endDrag = (event: PointerEvent<SVGSVGElement>) => {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  };

  return (
    <section className="grammar-atlas" aria-label="Hindi grammar atlas">
      <div className="atlas-intro">
        <div>
          <span className="atlas-kicker">
            <Layers size={16} /> A LANGUAGE, LAYER BY LAYER
          </span>
          <p>Follow a branch. Find a pattern. See how Devanagari, postpositions, and verbs connect.</p>
        </div>
        <div className="atlas-stats">
          <span>
            <strong>{roots.length}</strong> areas
          </span>
          <span>
            <strong>{grammarNodes.filter((n) => n.layer === 'rule').length}</strong> rules
          </span>
          <span>
            <strong>5</strong> layers
          </span>
        </div>
      </div>

      <div className="atlas-search-row">
        <label className="atlas-search">
          <Search size={18} />
          <span className="sr-only">Search grammar in Devanagari, reading aids, English, or Russian</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Hindi, Latin, Cyrillic, English, or Russian…"
            aria-controls={`${uid}-results`}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear grammar search">
              <X size={18} />
            </button>
          )}
        </label>
        <div className="atlas-mode" aria-label="Atlas display">
          <button aria-pressed={mode === 'graph'} onClick={() => setMode('graph')}>
            <Network size={16} /> Graph
          </button>
          <button aria-pressed={mode === 'outline'} onClick={() => setMode('outline')}>
            <List size={16} /> Text explorer
          </button>
        </div>
      </div>

      {query.trim() && (
        <div id={`${uid}-results`} className="atlas-results">
          <p role="status">
            {result.length
              ? `${result.length} matches${result.length > 40 ? ' · showing the first 40' : ''}`
              : 'No matches. Try “ergative”, “पानी”, “падеж”, or “postposition”.'}
          </p>
          <div>
            {result.slice(0, 40).map((item) => (
              <button key={item.id} onClick={() => navigate(item.id)}>
                <span>
                  <strong>
                    {item.layer === 'example' ? item.example?.hi ?? item.title.en : nodeLabel(item)}
                  </strong>
                  <small>
                    {grammarPath(item.id)
                      .slice(0, -1)
                      .map((n) => nodeLabel(n))
                      .join(' › ')}{' '}
                    · {kinds[item.layer]}
                  </small>
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </div>
      )}

      <nav className="atlas-breadcrumb" aria-label="Grammar hierarchy">
        {path.map((item, index) => (
          <span key={item.id}>
            {index > 0 && <ChevronRight size={14} />}
            <button
              aria-current={item.id === focusId ? 'location' : undefined}
              onClick={() => navigate(item.id)}
            >
              {index === 0 && <Home size={14} />}
              {nodeLabel(item)}
            </button>
          </span>
        ))}
      </nav>

      <div className="atlas-workspace">
        <div className="atlas-canvas-panel">
          <div className="atlas-canvas-top">
            <span>
              Layer {path.length} / 5 · {kinds[node.layer]}
            </span>
            <button disabled={!node.parentId} onClick={() => node.parentId && navigate(node.parentId)}>
              <ArrowLeft size={15} /> Up one layer
            </button>
          </div>

          {mode === 'graph' ? (
            <>
              <div className="atlas-controls">
                <label>
                  Nested preview
                  <select value={depth} onChange={(e) => setDepth(Number(e.target.value))}>
                    <option value={0}>Off</option>
                    <option value={1}>1 layer</option>
                    <option value={2}>2 layers</option>
                  </select>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={connections}
                    onChange={(e) => setConnections(e.target.checked)}
                  />{' '}
                  Cross-links
                </label>
                <div className="atlas-zoom">
                  <button
                    onClick={() => zoom(-0.25)}
                    disabled={camera.zoom <= 0.65}
                    aria-label="Zoom out"
                  >
                    <ZoomOut size={17} />
                  </button>
                  <output aria-label="Zoom level">{Math.round(camera.zoom * 100)}%</output>
                  <button
                    onClick={() => zoom(0.25)}
                    disabled={camera.zoom >= 3}
                    aria-label="Zoom in"
                  >
                    <ZoomIn size={17} />
                  </button>
                  <button
                    onClick={() => setCamera({ x: 0, y: 0, zoom: 1 })}
                    aria-label="Fit graph"
                  >
                    <Maximize2 size={17} />
                  </button>
                </div>
              </div>

              <div className="atlas-graph-scroll">
                <svg
                  ref={svg}
                  className="atlas-graph"
                  viewBox="0 0 1000 780"
                  role="group"
                  aria-labelledby={`${uid}-title ${uid}-help`}
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === '+' || event.key === '=') {
                      event.preventDefault();
                      zoom(0.25);
                    } else if (event.key === '-') {
                      event.preventDefault();
                      zoom(-0.25);
                    } else if (event.key === 'Home') {
                      event.preventDefault();
                      setCamera({ x: 0, y: 0, zoom: 1 });
                    } else if (
                      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
                    ) {
                      event.preventDefault();
                      setCamera((c) => ({
                        ...c,
                        x:
                          c.x +
                          (event.key === 'ArrowLeft' ? 40 : event.key === 'ArrowRight' ? -40 : 0),
                        y:
                          c.y +
                          (event.key === 'ArrowUp' ? 40 : event.key === 'ArrowDown' ? -40 : 0),
                      }));
                    }
                  }}
                  onPointerDown={(event) => {
                    if (
                      event.button !== 0 ||
                      drag.current ||
                      (event.target as Element).closest('[data-branch]')
                    ) {
                      return;
                    }
                    const matrix = event.currentTarget.getScreenCTM();
                    if (!matrix) return;
                    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
                      matrix.inverse(),
                    );
                    drag.current = {
                      pointer: event.pointerId,
                      x: point.x,
                      y: point.y,
                      originX: camera.x,
                      originY: camera.y,
                    };
                    event.currentTarget.setPointerCapture(event.pointerId);
                  }}
                  onPointerMove={move}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onLostPointerCapture={endDrag}
                >
                  <title id={`${uid}-title`}>{`${nodeLabel(node)}: layered grammar graph`}</title>
                  <desc id={`${uid}-help`}>
                    Select a labelled circle to explore its branch. Drag background to pan, use arrow keys to pan, plus and minus to zoom, and Home to fit.
                  </desc>
                  <defs>
                    <pattern
                      id={`${uid}-dots`}
                      width="24"
                      height="24"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle cx="1" cy="1" r="1" fill="var(--border)" />
                    </pattern>
                  </defs>
                  <rect width="1000" height="780" fill={`url(#${uid}-dots)`} />
                  <g
                    transform={`translate(${500 + camera.x} ${390 + camera.y}) scale(${camera.zoom}) translate(-500 -390)`}
                  >
                    <circle cx="500" cy="390" r="270" className="atlas-orbit" />
                    {children.map((child, i) => (
                      <line
                        key={child.id}
                        x1="500"
                        y1="390"
                        x2={positions[i].x}
                        y2={positions[i].y}
                        className="atlas-contains"
                      />
                    ))}
                    {connections &&
                      graphEdges.map((link) => {
                        const a = positions[children.findIndex((n) => n.id === link.branchFrom)];
                        const b = positions[children.findIndex((n) => n.id === link.branchTo)];
                        if (!a || !b) return null;
                        return (
                          <path
                            key={`${link.from}-${link.to}`}
                            d={`M ${a.x} ${a.y} Q 500 390 ${b.x} ${b.y}`}
                            className="atlas-cross-link"
                          >
                            <title>{supportLang === 'ru' ? link.ru : link.en}</title>
                          </path>
                        );
                      })}
                    <g className="atlas-centre">
                      <circle cx="500" cy="390" r="91" />
                      <text
                        x="500"
                        y={371 - (wrapLabel(nodeLabel(node)).length - 1) * 10}
                        textAnchor="middle"
                      >
                        {wrapLabel(nodeLabel(node)).map((line, i) => (
                          <tspan key={i} x="500" dy={i ? 21 : 0}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                      <text className="atlas-centre-meta" x="500" y="433" textAnchor="middle">
                        {children.length ? `${children.length} branches` : 'Finest layer'}
                      </text>
                    </g>
                    {children.map((child, i) => {
                      const pos = positions[i];
                      const lines = wrapLabel(nodeLabel(child));
                      const count = grammarChildren(child.id).length;
                      return (
                        <g
                          key={child.id}
                          className="atlas-node"
                          style={{ color: colour(child.id) }}
                          data-branch={child.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`Explore ${nodeLabel(child)}, ${kinds[child.layer]}${
                            count ? `, ${count} branches` : ''
                          }`}
                          onClick={() => navigate(child.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              navigate(child.id);
                            }
                          }}
                        >
                          <title>{`${nodeLabel(child)}: ${
                            supportLang === 'ru' ? child.summary.ru : child.summary.en
                          }`}</title>
                          <circle className="atlas-node-disc" cx={pos.x} cy={pos.y} r={pos.radius} />
                          <BranchPreview
                            id={child.id}
                            x={pos.x}
                            y={pos.y}
                            radius={pos.radius}
                            depth={depth}
                          />
                          <rect
                            x={pos.x - 72}
                            y={pos.y - 12 - (lines.length - 1) * 10}
                            width="144"
                            height={lines.length * 21 + 7}
                            rx="8"
                            className="atlas-label-back"
                          />
                          <text
                            x={pos.x}
                            y={pos.y + 4 - (lines.length - 1) * 10}
                            textAnchor="middle"
                          >
                            {lines.map((line, j) => (
                              <tspan key={j} x={pos.x} dy={j ? 21 : 0}>
                                {line}
                              </tspan>
                            ))}
                          </text>
                        </g>
                      );
                    })}
                    {!children.length && (
                      <text x="500" y="527" className="atlas-leaf-hint" textAnchor="middle">
                        Read the detail panel, or go up one layer.
                      </text>
                    )}
                  </g>
                </svg>
              </div>
              <div className="atlas-legend">
                <span>
                  <i /> Contains
                </span>
                <span>
                  <i className="dashed" /> Grammatical relationship
                </span>
                <span>Small circles = deeper branches</span>
              </div>
              <p className="atlas-help">
                Select a labelled circle to go deeper. Drag to pan; use + / − to zoom. On narrow screens, scroll the graph or switch to Text explorer.
              </p>
            </>
          ) : (
            <div className="atlas-outline">
              <p>Explore the same hierarchy without the graph.</p>
              {children.length ? (
                children.map((child) => (
                  <button key={child.id} onClick={() => navigate(child.id)}>
                    <span className="atlas-outline-dot" style={{ background: colour(child.id) }} />
                    <span>
                      <small>
                        {kinds[child.layer]}
                        {grammarChildren(child.id).length
                          ? ` · ${grammarChildren(child.id).length} branches`
                          : ''}
                      </small>
                      <strong>{nodeLabel(child)}</strong>
                      <span>
                        {child.title.hi ??
                          (supportLang === 'ru' ? child.summary.ru : child.summary.en)}
                      </span>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))
              ) : (
                <p>
                  This is the deepest layer. The explanation and related concepts are in the detail panel.
                </p>
              )}
            </div>
          )}
        </div>

        <aside className="atlas-detail" aria-label="Selected grammar concept">
          <span className="atlas-kicker">
            {kinds[node.layer]} <span>0{path.length}</span>
          </span>
          <h2 ref={heading} tabIndex={-1}>
            <SupportCopy text={node.title} supportLang={supportLang} />
          </h2>
          {node.title.hi && node.layer !== 'example' && (
            <p lang="hi" className="atlas-russian-title">
              {node.title.hi}
            </p>
          )}
          <p>
            <SupportCopy text={node.summary} supportLang={supportLang} />
          </p>
          {example?.example && (
            <div className="atlas-example">
              <span className="atlas-kicker">IN USE</span>
              <p lang="hi">{example.example.hi}</p>
              <ReadingAids
                latinApprox={example.example.latinApprox}
                cyrillicApprox={example.example.cyrillicApprox}
                showLatin={showLatin}
                showCyrillic={showCyrillic}
              />
              <p className="atlas-translation">
                <SupportCopy
                  text={{ en: example.example.en, ru: example.example.ru }}
                  supportLang={supportLang}
                />
              </p>
              <button onClick={() => speak(example.example!.hi)}>
                <Volume2 size={16} /> Listen
              </button>
            </div>
          )}
          {children.length > 0 && (
            <div className="atlas-branch-list">
              <h3>Explore this layer</h3>
              {children.map((child) => (
                <button key={child.id} onClick={() => navigate(child.id)}>
                  <span>{nodeLabel(child)}</span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          )}
          {rule?.lessonIds[0] && (
            <button className="atlas-course" onClick={() => onCourse(rule.lessonIds[0])}>
              <BookOpen size={17} /> Open related course unit <ArrowRight size={15} />
            </button>
          )}
          <div className="atlas-scope">
            Cross-level reference mapping Modern Standard Hindi grammar. This atlas does not claim complete B1 to C2 course mastery or official exam certification.
          </div>
        </aside>
      </div>

      <section className="atlas-relationships" aria-labelledby={`${uid}-relations`}>
        <div className="atlas-section-heading">
          <div>
            <span className="atlas-kicker">BEYOND THE BRANCH</span>
            <h2 id={`${uid}-relations`}>How the pieces connect</h2>
          </div>
          <span>
            {related.length} relationships{' '}
            {focusId === grammarRootId ? 'across the system' : 'involving this branch'}
          </span>
        </div>
        <p>
          Dashed graph lines connect the visible branches containing these concepts. Select either endpoint to jump straight to that rule.
        </p>
        <div className="atlas-relations-grid">
          {(allRelations ? related : related.slice(0, 6)).map((link) => (
            <article key={`${link.from}-${link.to}`}>
              <div>
                <button onClick={() => navigate(link.from)}>
                  {nodeLabel(grammarById.get(link.from)!)}
                </button>
                <ArrowRight size={16} />
                <button onClick={() => navigate(link.to)}>
                  {nodeLabel(grammarById.get(link.to)!)}
                </button>
              </div>
              <p>
                <SupportCopy text={{ en: link.en, ru: link.ru }} supportLang={supportLang} />
              </p>
            </article>
          ))}
        </div>
        {!related.length && (
          <p>No authored cross-links at this leaf. Go up a layer to explore its connections.</p>
        )}
        {related.length > 6 && (
          <button
            className="atlas-show-more"
            aria-expanded={allRelations}
            onClick={() => setAllRelations(!allRelations)}
          >
            {allRelations ? 'Show fewer relationships' : `Show all ${related.length} relationships`}
          </button>
        )}
      </section>

      <details className="atlas-reference">
        <summary>How to use the atlas</summary>
        <p>
          The five layers are system → area → topic → rule → example. Nested circles repeat this structure at each scale across all eight Hindi grammar areas.
        </p>
        <p>Use Text explorer for a linear, keyboard-accessible route through the same hierarchy.</p>
      </details>
    </section>
  );
}
