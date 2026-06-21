// conditionNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const ConditionNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [condition, setCondition] = useState(data?.condition || '');

  return (
    <BaseNode
      id={id}
      title="Condition"
      icon="🔀"
      accentColor="#818cf8"
      handles={[
        { type: 'target', position: Position.Left,  id: `${id}-input` },
        { type: 'source', position: Position.Right, id: `${id}-true`,  style: { top: '35%' } },
        { type: 'source', position: Position.Right, id: `${id}-false`, style: { top: '65%' } },
      ]}
      fields={[
        {
          label: 'Condition Expression', name: 'condition', type: 'text', value: condition,
          placeholder: 'e.g. score > 0.5',
          onChange: (e) => { setCondition(e.target.value); updateNodeField(id, 'condition', e.target.value); },
        },
      ]}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
        <span style={{ color: '#86efac' }}>✓ True</span>
        <span style={{ color: '#fca5a5' }}>✗ False</span>
      </div>
    </BaseNode>
  );
};
