// llmNode.js
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const LLMNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      title="LLM"
      icon="🧠"
      accentColor="#a855f7"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-system`, style: { top: '33%' }, label: 'sys' },
        { type: 'target', position: Position.Left, id: `${id}-prompt`, style: { top: '67%' }, label: 'prompt' },
        { type: 'source', position: Position.Right, id: `${id}-response`, label: 'out' },
      ]}
      fields={[]}
    >
      <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', textAlign: 'center', padding: '4px 0' }}>
        Large Language Model
      </p>
    </BaseNode>
  );
};
