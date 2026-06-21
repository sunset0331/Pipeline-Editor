// transformNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const TransformNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [transform, setTransform] = useState(data?.transform || 'uppercase');
  const [field, setField]         = useState(data?.field     || '');

  return (
    <BaseNode
      id={id}
      title="Transform"
      icon="⚡"
      accentColor="#38bdf8"
      handles={[
        { type: 'target', position: Position.Left,  id: `${id}-input` },
        { type: 'source', position: Position.Right, id: `${id}-output` },
      ]}
      fields={[
        {
          label: 'Field', name: 'field', type: 'text', value: field,
          placeholder: 'field name (blank = all)',
          onChange: (e) => { setField(e.target.value); updateNodeField(id, 'field', e.target.value); },
        },
        {
          label: 'Operation', name: 'transform', type: 'select', value: transform,
          options: [
            { value: 'uppercase', label: 'UPPERCASE' },
            { value: 'lowercase', label: 'lowercase' },
            { value: 'trim',      label: 'Trim whitespace' },
            { value: 'reverse',   label: 'Reverse string' },
            { value: 'stringify', label: 'Stringify (JSON)' },
          ],
          onChange: (e) => { setTransform(e.target.value); updateNodeField(id, 'transform', e.target.value); },
        },
      ]}
    />
  );
};
