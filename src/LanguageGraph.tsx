import { useState } from 'react';
import { ArrowRight, MoveHorizontal, Volume2 } from 'lucide-react';
import { SupportCopy } from './BilingualText.js';
import type { CefrLevel } from './levels.js';
import { languageGraphs, relationGeometry, type LanguageGraph } from './relations.js';
import type { SupportLang } from './text.js';

export function LanguageRelations({
  level,
  supportLang,
  speak,
  onCourse,
  onLessons,
}: {
  onLessons?: () => void;
  level: CefrLevel;
  supportLang: SupportLang;
  speak: (text: string) => void;
  onCourse: (id: string) => void;
}) {
  const graphs = languageGraphs.filter(
    (graph) => graph.level === level || graph.level === 'cross-level',
  );
  const displayGraphs = graphs.length ? graphs : languageGraphs;
  const [selectedId, setSelectedId] = useState(displayGraphs[0]?.id ?? '');
  const graph = displayGraphs.find((item) => item.id === selectedId) ?? displayGraphs[0];

  if (!graph) {
    return (
      <section className="planned-module">
        <h2>No {level} relationship graphs yet</h2>
        <p>Explore structural patterns in the A1 and A2 modules.</p>
        {onLessons && (
          <button className="btn btn-outline" onClick={onLessons}>
            Open course units
            <ArrowRight size={16} />
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="language-relations">
      <div className="relations-heading">
        <div>
          <h2>Explore how Hindi connects.</h2>
          <p>
            Causative triads, oblique inflection, agreement chains, and root families. Every arrow states a specific structural relationship.
          </p>
        </div>
        <label className="preference-field">
          Language pattern
          <select value={graph.id} onChange={(event) => setSelectedId(event.target.value)}>
            {displayGraphs.map((item) => (
              <option value={item.id} key={item.id}>
                {supportLang === 'ru' ? item.title.ru : item.title.en}
              </option>
            ))}
          </select>
        </label>
      </div>
      <RelationshipDiagram
        key={graph.id}
        graph={graph}
        supportLang={supportLang}
        speak={speak}
      />
      <p className="scope-inline">
        <SupportCopy text={graph.summary} supportLang={supportLang} />
      </p>
      <button className="text-button" onClick={() => onCourse(graph.unitId)}>
        Open related foundation unit
        <ArrowRight size={16} />
      </button>
    </section>
  );
}

function RelationshipDiagram({
  graph,
  supportLang,
  speak,
}: {
  graph: LanguageGraph;
  supportLang: SupportLang;
  speak: (text: string) => void;
}) {
  const [selected, setSelected] = useState(graph.nodes[0].id);
  const active = graph.nodes.find((node) => node.id === selected) ?? graph.nodes[0];
  const connected = graph.edges.filter(
    (edge) => edge.from === active.id || edge.to === active.id,
  );

  return (
    <>
      <div className="relation-legend" aria-label="Node types">
        {[...new Set(graph.nodes.map((node) => node.kind))].map((kind) => (
          <span className={`relation-kind ${kind}`} key={kind}>
            {kind}
          </span>
        ))}
      </div>
      <p className="graph-pan-hint">
        <MoveHorizontal size={16} />
        Scroll sideways on small screens. Select a node, or read the full relationship list below.
      </p>
      <div
        className="relation-viewport"
        tabIndex={0}
        role="region"
        aria-label={`${graph.title.en}, scrollable relationship graph`}
      >
        <svg className="relation-diagram" viewBox="0 0 1300 740" role="group" aria-label={graph.title.en}>
          <defs>
            <marker
              id={`arrow-${graph.id}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" />
            </marker>
          </defs>
          {graph.edges.map((edge) => {
            const { x1, y1, x2, y2, labelX, labelY } = relationGeometry(graph, edge);
            const highlighted = connected.includes(edge);
            const edgeLabel = supportLang === 'ru' ? edge.label.ru : edge.label.en;
            return (
              <g
                className={highlighted ? 'relation-edge highlighted' : 'relation-edge'}
                key={`${edge.from}-${edge.to}`}
              >
                <path d={`M${x1},${y1} L${x2},${y2}`} markerEnd={`url(#arrow-${graph.id})`} />
                <rect x={labelX - 115} y={labelY - 19} width="230" height="38" rx="8" />
                <text x={labelX} y={labelY + 7}>
                  {edgeLabel}
                </text>
              </g>
            );
          })}
          {graph.nodes.map((node) => (
            <g
              key={node.id}
              className={`relation-node ${node.kind} ${active.id === node.id ? 'selected' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`${node.label}: ${node.kind}. ${node.en}`}
              aria-pressed={active.id === node.id}
              onClick={() => setSelected(node.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(node.id);
                }
              }}
            >
              <rect x={node.x - 125} y={node.y - 46} width="250" height="92" rx="12" />
              <text x={node.x} y={node.y - 5} lang="hi">
                {node.label}
              </text>
              <text className="relation-node-type" x={node.x} y={node.y + 26}>
                {node.kind}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <section className="relation-inspector" aria-label="Selected language relationship" aria-live="polite">
        <div>
          <span className="eyebrow muted">{active.kind}</span>
          <h3 lang="hi">{active.hi}</h3>
          <p>
            <SupportCopy text={{ en: active.en, ru: active.ru }} supportLang={supportLang} />
          </p>
        </div>
        <button className="btn btn-outline" onClick={() => speak(active.hi)}>
          <Volume2 size={18} />
          Hear {active.hi}
        </button>
      </section>

      <details className="relation-list">
        <summary>Read all {graph.edges.length} relationships</summary>
        <ul>
          {graph.edges.map((edge) => {
            const fromNode = graph.nodes.find((node) => node.id === edge.from)!;
            const toNode = graph.nodes.find((node) => node.id === edge.to)!;
            return (
              <li key={`${edge.from}-${edge.to}`}>
                <strong lang="hi">
                  {fromNode.hi} → {toNode.hi}
                </strong>
                <span className="relation-edge-label">
                  <SupportCopy text={edge.label} supportLang={supportLang} />
                </span>
                <p>
                  <SupportCopy text={edge.explanation} supportLang={supportLang} />
                </p>
              </li>
            );
          })}
        </ul>
      </details>
    </>
  );
}
