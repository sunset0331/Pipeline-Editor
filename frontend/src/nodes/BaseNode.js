// Reusable base node abstraction for all pipeline nodes

import { Handle } from 'reactflow';

/**
 * BaseNode - Reusable pipeline node component
 *
 * @param {string}   id           - ReactFlow node id
 * @param {string}   title        - Node header label
 * @param {string}   icon         - Emoji or icon character for the node
 * @param {string}   accentColor  - CSS color for the node's accent/border
 * @param {Array}    handles      - Array of handle configs:
 *                                  { type, position, id, style?, label? }
 * @param {Array}    fields       - Array of field configs:
 *                                  { label, name, type, options?, value, onChange, style? }
 * @param {ReactNode} children    - Optional extra content rendered below fields
 * @param {object}   style        - Optional style overrides for the node container
 * @param {number}   minWidth     - Minimum width of the node
 */
export const BaseNode = ({
  id,
  title,
  icon = '⚙️',
  accentColor = '#6366f1',
  handles = [],
  fields = [],
  children,
  style = {},
  minWidth = 220,
}) => {
  return (
    <div
      className="base-node"
      style={{
        minWidth,
        border: `1.5px solid ${accentColor}44`,
        boxShadow: `0 0 16px ${accentColor}22, 0 4px 24px #0006`,
        ...style,
      }}
    >
      {/* Handles — rendered directly in the node root (NO children) */}
      {handles.map((handle) => (
        <Handle
          key={handle.id}
          type={handle.type}
          position={handle.position}
          id={handle.id}
          style={handle.style}
        />
      ))}

      {/* Node Header */}
      <div className="node-header" style={{ borderBottom: `1px solid ${accentColor}44` }}>
        <span className="node-icon">{icon}</span>
        <span className="node-title">{title}</span>
        <span className="node-accent-dot" style={{ background: accentColor }} />
      </div>

      {/* Node Fields */}
      {fields.length > 0 && (
        <div className="node-body">
          {fields.map((field) => (
            <div key={field.name} className="node-field" style={field.containerStyle}>
              <label className="node-label">{field.label}</label>
              {field.type === 'select' ? (
                <select
                  className="node-select"
                  value={field.value}
                  onChange={field.onChange}
                  style={{ borderColor: `${accentColor}66` }}
                >
                  {(field.options || []).map((opt) => (
                    <option key={opt.value ?? opt} value={opt.value ?? opt}>
                      {opt.label ?? opt}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  className="node-textarea"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={field.placeholder || ''}
                  rows={field.rows || 3}
                  style={{ borderColor: `${accentColor}66`, ...field.style }}
                />
              ) : (
                <input
                  className="node-input"
                  type={field.type || 'text'}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={field.placeholder || ''}
                  style={{ borderColor: `${accentColor}66`, ...field.style }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Optional children slot */}
      {children && <div className="node-body">{children}</div>}
    </div>
  );
};
