// mergeNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const MergeNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [strategy, setStrategy] = useState(data?.strategy || 'concat');

  return (
    <BaseNode
      id={id}
      title="Merge"
      icon="🔀"
      accentColor="#fb923c"
      handles={[
        { type: 'target', position: Position.Left,  id: `${id}-a`, style: { top: '35%' } },
        { type: 'target', position: Position.Left,  id: `${id}-b`, style: { top: '65%' } },
        { type: 'source', position: Position.Right, id: `${id}-merged` },
      ]}
      fields={[
        {
          label: 'Strategy', name: 'strategy', type: 'select', value: strategy,
          options: [
            { value: 'concat',   label: 'Concatenate' },
            { value: 'sum',      label: 'Sum' },
            { value: 'override', label: 'Override (B wins)' },
            { value: 'zip',      label: 'Zip' },
          ],
          onChange: (e) => { setStrategy(e.target.value); updateNodeField(id, 'strategy', e.target.value); },
        },
      ]}
    />
  );
};
