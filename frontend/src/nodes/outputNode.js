// outputNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const OutputNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [currName, setCurrName] = useState(data?.outputName || id.replace('customOutput-', 'output_'));
  const [outputType, setOutputType] = useState(data?.outputType || 'Text');

  return (
    <BaseNode
      id={id}
      title="Output"
      icon="📤"
      accentColor="#34d399"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-value` },
      ]}
      fields={[
        {
          label: 'Name', name: 'outputName', type: 'text', value: currName,
          onChange: (e) => { setCurrName(e.target.value); updateNodeField(id, 'outputName', e.target.value); },
        },
        {
          label: 'Type', name: 'outputType', type: 'select', value: outputType,
          options: [{ value: 'Text', label: 'Text' }, { value: 'Image', label: 'Image' }],
          onChange: (e) => { setOutputType(e.target.value); updateNodeField(id, 'outputType', e.target.value); },
        },
      ]}
    />
  );
};
