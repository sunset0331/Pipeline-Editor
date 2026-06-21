// textNode.js — Part 3: Dynamic resize + {{variable}} handle creation

import { useState, useEffect, useRef } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';

const VAR_REGEX = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;

const extractVariables = (text) => {
  const vars = [];
  const seen = new Set();
  let match;
  const regex = new RegExp(VAR_REGEX.source, 'g');
  while ((match = regex.exec(text)) !== null) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      vars.push(match[1]);
    }
  }
  return vars;
};

export const TextNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const [variables, setVariables] = useState(() => extractVariables(data?.text || '{{input}}'));
  const [width, setWidth] = useState(220);
  const textareaRef = useRef(null);
  const mirrorRef   = useRef(null);

  // Re-extract variables whenever text changes
  useEffect(() => {
    setVariables(extractVariables(currText));
  }, [currText]);

  // Auto-resize: use a hidden mirror div to measure natural text width/height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
    if (mirrorRef.current) {
      const naturalW = mirrorRef.current.scrollWidth;
      setWidth(Math.min(Math.max(naturalW + 48, 220), 500));
    }
  }, [currText]);

  const handleChange = (e) => {
    setCurrText(e.target.value);
    updateNodeField(id, 'text', e.target.value);
  };

  return (
    <div
      className="base-node"
      style={{
        width,
        minWidth: 220,
        border: '1.5px solid #f59e0b44',
        boxShadow: '0 0 16px #f59e0b22, 0 4px 24px #0006',
        transition: 'width 0.12s ease',
      }}
    >
      {/* Dynamic variable handles */}
      {variables.map((varName, i) => (
        <Handle
          key={varName}
          type="target"
          position={Position.Left}
          id={`${id}-${varName}`}
          style={{
            top: variables.length === 1
              ? '50%'
              : `${20 + (i * 60) / Math.max(variables.length - 1, 1)}%`,
          }}
        />
      ))}

      {/* Output handle */}
      <Handle type="source" position={Position.Right} id={`${id}-output`} />

      {/* Header */}
      <div className="node-header" style={{ borderBottom: '1px solid #f59e0b44' }}>
        <span className="node-icon">📝</span>
        <span className="node-title">Text</span>
        <span className="node-accent-dot" style={{ background: '#f59e0b' }} />
      </div>

      {/* Body */}
      <div className="node-body">
        <label className="node-label">Content</label>

        {/* Hidden mirror for measuring text width */}
        <div
          ref={mirrorRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            visibility: 'hidden',
            whiteSpace: 'pre',
            fontSize: 12,
            fontFamily: 'JetBrains Mono, monospace',
            padding: '6px 8px',
            pointerEvents: 'none',
          }}
        >
          {currText || ' '}
        </div>

        <textarea
          ref={textareaRef}
          className="node-textarea"
          value={currText}
          onChange={handleChange}
          placeholder="Type text... use {{varName}} for inputs"
          rows={2}
          style={{
            width: '100%',
            resize: 'none',
            overflow: 'hidden',
            borderColor: '#f59e0b66',
          }}
        />

        {variables.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
            {variables.map((v) => (
              <span key={v} className="var-badge">{`{{${v}}}`}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
