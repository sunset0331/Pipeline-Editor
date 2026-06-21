// filterNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const FilterNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [field, setField]       = useState(data?.field     || '');
  const [condition, setCondition] = useState(data?.condition || 'equals');
  const [value, setValue]       = useState(data?.value     || '');

  return (
    <BaseNode
      id={id}
      title="Filter"
      icon="🔍"
      accentColor="#f472b6"
      handles={[
        { type: 'target', position: Position.Left,  id: `${id}-data` },
        { type: 'source', position: Position.Right, id: `${id}-pass`, style: { top: '35%' } },
        { type: 'source', position: Position.Right, id: `${id}-fail`, style: { top: '65%' } },
      ]}
      fields={[
        {
          label: 'Field', name: 'field', type: 'text', value: field,
          placeholder: 'e.g. status',
          onChange: (e) => { setField(e.target.value); updateNodeField(id, 'field', e.target.value); },
        },
        {
          label: 'Condition', name: 'condition', type: 'select', value: condition,
          options: ['equals', 'not equals', 'contains', 'greater than', 'less than'],
          onChange: (e) => { setCondition(e.target.value); updateNodeField(id, 'condition', e.target.value); },
        },
        {
          label: 'Value', name: 'value', type: 'text', value: value,
          placeholder: 'compare value',
          onChange: (e) => { setValue(e.target.value); updateNodeField(id, 'value', e.target.value); },
        },
      ]}
    />
  );
};
