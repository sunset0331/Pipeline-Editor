// submit.js — Part 4: Backend integration with execution results modal

import { useState } from 'react';
import { useStore } from './store';

const TYPE_COLORS = {
  Input:     '#22d3ee',
  Text:      '#f59e0b',
  Filter:    '#f472b6',
  Transform: '#38bdf8',
  Merge:     '#fb923c',
  Condition: '#818cf8',
  Output:    '#34d399',
  LLM:       '#a855f7',
  'API Call':'#2dd4bf',
};

const ExecutionRow = ({ nodeId, result }) => {
  const color = TYPE_COLORS[result.type] || '#6366f1';
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: `1px solid ${color}33`,
      borderRadius: 8,
      padding: '10px 14px',
      marginBottom: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{
          background: `${color}22`,
          color,
          fontSize: 11,
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 4,
          letterSpacing: '0.05em',
        }}>
          {result.type}
        </span>
        {result.label && (
          <span style={{ color: '#94a3b8', fontSize: 12 }}>"{result.label}"</span>
        )}
      </div>

      {/* Output nodes */}
      {result.type === 'Output' && (
        <div style={{ fontSize: 13, color: '#e2e8f0' }}>
          <span style={{ color: '#64748b', marginRight: 6 }}>received:</span>
          <span style={{
            background: 'rgba(52,211,153,0.1)',
            border: '1px solid rgba(52,211,153,0.3)',
            borderRadius: 4,
            padding: '1px 8px',
            fontFamily: 'JetBrains Mono, monospace',
          }}>
            {String(result.value)}
          </span>
        </div>
      )}

      {/* Filter nodes */}
      {result.type === 'Filter' && (
        <div style={{ fontSize: 12 }}>
          <div style={{ color: '#94a3b8', marginBottom: 3 }}>
            {result.condition}
          </div>
          <div style={{
            color: result.result.includes('PASS') ? '#4ade80' : '#f87171',
            fontWeight: 600,
          }}>
            {result.result} → routed to <code style={{ fontSize: 11 }}>{result.routed_to}</code>
          </div>
        </div>
      )}

      {/* Transform nodes */}
      {result.type === 'Transform' && (
        <div style={{ fontSize: 12, color: '#94a3b8' }}>
          <span>{String(result.input)}</span>
          <span style={{ margin: '0 6px', color: '#38bdf8' }}>
            —[{result.operation}]→
          </span>
          <span style={{ color: '#e2e8f0' }}>{String(result.output)}</span>
        </div>
      )}

      {/* Merge nodes */}
      {result.type === 'Merge' && (
        <div style={{ fontSize: 12, color: '#94a3b8' }}>
          <div>A: {String(result.input_a)}</div>
          <div>B: {String(result.input_b)}</div>
          <div style={{ color: '#fb923c', marginTop: 3 }}>
            → {String(result.output)}
          </div>
        </div>
      )}

      {/* Text / Input / LLM / API / Condition nodes */}
      {['Text', 'Input', 'LLM', 'API Call', 'Condition'].includes(result.type) && (
        <div style={{
          fontSize: 12,
          fontFamily: 'JetBrains Mono, monospace',
          color: '#e2e8f0',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: 4,
          padding: '4px 8px',
          wordBreak: 'break-word',
        }}>
          {String(result.output || result.response || result.result || result.value || '—')}
        </div>
      )}
    </div>
  );
};

export const SubmitButton = () => {
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const { nodes, edges } = useStore.getState();

    try {
      const response = await fetch('http://localhost:8000/pipelines/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      setResult(await response.json());
    } catch (err) {
      setError(err.message || 'Failed to connect to backend');
    } finally {
      setLoading(false);
    }
  };

  const hasExecution = result?.execution && Object.keys(result.execution).length > 0;
  const executionEntries = hasExecution
    ? Object.entries(result.execution)
    : [];

  return (
    <>
      {/* ── Submit bar ── */}
      <div className="submit-bar">
        <button
          id="pipeline-submit-btn"
          className="submit-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <><span className="spinner" />Analyzing...</>
            : <><span>▶</span>Run Pipeline Analysis</>}
        </button>
      </div>

      {/* ── Error toast ── */}
      {error && (
        <div style={{
          position: 'fixed', bottom: 80, left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(239,68,68,0.15)',
          border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: 10, padding: '10px 20px',
          color: '#f87171', fontSize: 13, fontWeight: 500,
          zIndex: 999, backdropFilter: 'blur(8px)',
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* ── Results modal ── */}
      {result && (
        <div className="modal-overlay" onClick={() => setResult(null)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 520, width: '92vw', maxHeight: '85vh', overflowY: 'auto' }}
          >
            <span className="modal-icon">{result.is_dag ? '✅' : '⚠️'}</span>
            <h2 className="modal-title">Pipeline Analysis</h2>

            {/* Stats row */}
            <div className="modal-stats">
              <div className="modal-stat">
                <span className="modal-stat-value">{result.num_nodes}</span>
                <span className="modal-stat-label">Nodes</span>
              </div>
              <div className="modal-stat">
                <span className="modal-stat-value">{result.num_edges}</span>
                <span className="modal-stat-label">Edges</span>
              </div>
              <div className="modal-stat">
                <span className="modal-stat-value" style={{ fontSize: 16 }}>
                  {result.is_dag ? '✓' : '✗'}
                </span>
                <span className="modal-stat-label">DAG</span>
              </div>
            </div>

            <div className={`modal-dag-badge ${result.is_dag ? 'is-dag' : 'not-dag'}`}>
              {result.is_dag
                ? '✓ Valid DAG — No cycles detected'
                : '✗ Cycle detected — Not a DAG'}
            </div>

            {/* Execution trace */}
            {hasExecution && (
              <div style={{ marginTop: 20, textAlign: 'left' }}>
                <div style={{
                  fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
                  color: '#64748b', marginBottom: 10, textTransform: 'uppercase',
                }}>
                  Execution Trace
                </div>
                {executionEntries.map(([nodeId, res]) => (
                  <ExecutionRow key={nodeId} nodeId={nodeId} result={res} />
                ))}
              </div>
            )}

            {!result.is_dag && (
              <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 12 }}>
                Execution skipped — pipeline contains a cycle.
              </p>
            )}

            <button className="modal-close-btn" onClick={() => setResult(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
