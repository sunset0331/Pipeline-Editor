// toolbar.js
import { DraggableNode } from './draggableNode';

const NODE_DEFS = [
  // Original 4
  { type: 'customInput',  label: 'Input',     icon: '📥', color: '#22d3ee' },
  { type: 'llm',          label: 'LLM',       icon: '🧠', color: '#a855f7' },
  { type: 'customOutput', label: 'Output',    icon: '📤', color: '#34d399' },
  { type: 'text',         label: 'Text',      icon: '📝', color: '#f59e0b' },
  // 5 New nodes
  { type: 'filter',       label: 'Filter',    icon: '🔍', color: '#f472b6' },
  { type: 'merge',        label: 'Merge',     icon: '🔀', color: '#fb923c' },
  { type: 'transform',    label: 'Transform', icon: '⚡', color: '#38bdf8' },
  { type: 'condition',    label: 'Condition', icon: '🔀', color: '#818cf8' },
  { type: 'api',          label: 'API Call',  icon: '🌐', color: '#2dd4bf' },
];

export const PipelineToolbar = () => {
  return (
    <div className="toolbar">
      <div className="toolbar-brand">
        <div className="toolbar-brand-logo">⚡</div>
        <span className="toolbar-brand-text">VectorShift</span>
      </div>

      <div className="toolbar-divider" />
      <span className="toolbar-label">Nodes</span>
      <div className="toolbar-divider" />

      <div className="toolbar-nodes">
        {NODE_DEFS.map((n) => (
          <DraggableNode
            key={n.type}
            type={n.type}
            label={n.label}
            icon={n.icon}
            color={n.color}
          />
        ))}
      </div>
    </div>
  );
};
