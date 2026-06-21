// apiNode.js
import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const APINode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [url, setUrl]         = useState(data?.url     || 'https://api.example.com/');
  const [method, setMethod]   = useState(data?.method  || 'GET');
  const [headers, setHeaders] = useState(data?.headers || '');

  return (
    <BaseNode
      id={id}
      title="API Call"
      icon="🌐"
      accentColor="#2dd4bf"
      handles={[
        { type: 'target', position: Position.Left,  id: `${id}-body` },
        { type: 'source', position: Position.Right, id: `${id}-response`, style: { top: '40%' } },
        { type: 'source', position: Position.Right, id: `${id}-error`,    style: { top: '65%' } },
      ]}
      fields={[
        {
          label: 'Method', name: 'method', type: 'select', value: method,
          options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
          onChange: (e) => { setMethod(e.target.value); updateNodeField(id, 'method', e.target.value); },
        },
        {
          label: 'URL', name: 'url', type: 'text', value: url,
          placeholder: 'https://...',
          onChange: (e) => { setUrl(e.target.value); updateNodeField(id, 'url', e.target.value); },
        },
        {
          label: 'Headers (JSON)', name: 'headers', type: 'text', value: headers,
          placeholder: '{"Auth": "Bearer ..."}',
          onChange: (e) => { setHeaders(e.target.value); updateNodeField(id, 'headers', e.target.value); },
        },
      ]}
    />
  );
};
