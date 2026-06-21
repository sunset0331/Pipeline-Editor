// inputNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const InputNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [currName, setCurrName] = useState(data?.inputName || id.replace('customInput-', 'input_'));
  const [inputType, setInputType] = useState(data?.inputType || 'Text');

  return (
    <BaseNode
      id={id}
      title="Input"
      icon="📥"
      accentColor="#22d3ee"
      handles={[
        { type: 'source', position: Position.Right, id: `${id}-value` },
      ]}
      fields={[
        {
          label: 'Name', name: 'inputName', type: 'text', value: currName,
          onChange: (e) => { setCurrName(e.target.value); updateNodeField(id, 'inputName', e.target.value); },
        },
        {
          label: 'Type', name: 'inputType', type: 'select', value: inputType,
          options: [{ value: 'Text', label: 'Text' }, { value: 'File', label: 'File' }],
          onChange: (e) => { setInputType(e.target.value); updateNodeField(id, 'inputType', e.target.value); },
        },
      ]}
    />
  );
};
