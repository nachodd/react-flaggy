import React, { useState } from 'react';
import { useDevTools } from '../hooks/useDevTools';

/**
 * DevTools panel component for feature flag management
 *
 * Provides a UI to:
 * - View all feature flags
 * - Toggle flag overrides
 * - Clear overrides
 * - See which flags are overridden
 *
 * @example
 * ```tsx
 * import { FeatureFlagsDevTools } from 'react-feature-flags';
 *
 * function App() {
 *   return (
 *     <>
 *       <MainApp />
 *       {process.env.NODE_ENV === 'development' && <FeatureFlagsDevTools />}
 *     </>
 *   );
 * }
 * ```
 */
export function FeatureFlagsDevTools() {
  const { flags, overrides, setOverride, clearOverrides, isOverridden } = useDevTools();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Filter flags based on search
  const filteredFlags = Object.entries(flags).filter(([name]) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  // Count overrides
  const overrideCount = Object.keys(overrides).length;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 9999,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '14px',
      }}
    >
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '10px 16px',
          backgroundColor: '#1a1a1a',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span>🚩 Feature Flags</span>
        {overrideCount > 0 && (
          <span
            style={{
              backgroundColor: '#ff6b6b',
              color: '#fff',
              borderRadius: '12px',
              padding: '2px 8px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            {overrideCount}
          </span>
        )}
      </button>

      {/* DevTools panel */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: '60px',
            right: 0,
            width: '400px',
            maxHeight: '600px',
            backgroundColor: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px',
              borderBottom: '1px solid #e0e0e0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>
              Feature Flags
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                padding: '0',
                width: '24px',
                height: '24px',
              }}
            >
              ×
            </button>
          </div>

          {/* Search */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0' }}>
            <input
              type="text"
              placeholder="Search flags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d0d0d0',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Flags list */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '8px',
            }}
          >
            {filteredFlags.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#999' }}>
                No flags found
              </div>
            ) : (
              filteredFlags.map(([name, value]) => {
                const currentValue = overrides[name] ?? value;
                const overridden = isOverridden(name);

                return (
                  <label
                    key={name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: overridden ? '#fff3cd' : 'transparent',
                      marginBottom: '4px',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (!overridden) {
                        e.currentTarget.style.backgroundColor = '#f5f5f5';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!overridden) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={currentValue}
                      onChange={(e) => {
                        if (overridden && e.target.checked === value) {
                          // Remove override if setting back to original
                          const newOverrides = { ...overrides };
                          delete newOverrides[name];
                          Object.entries(newOverrides).forEach(([k, v]) =>
                            setOverride(k, v)
                          );
                          if (Object.keys(newOverrides).length === 0) {
                            clearOverrides();
                          }
                        } else {
                          setOverride(name, e.target.checked);
                        }
                      }}
                      style={{ marginRight: '10px' }}
                    />
                    <span style={{ flex: 1, fontFamily: 'monospace' }}>{name}</span>
                    {overridden && (
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#856404',
                          backgroundColor: '#fff3cd',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          border: '1px solid #ffeaa7',
                        }}
                      >
                        override
                      </span>
                    )}
                  </label>
                );
              })
            )}
          </div>

          {/* Footer */}
          {overrideCount > 0 && (
            <div
              style={{
                padding: '12px 16px',
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '12px', color: '#666' }}>
                {overrideCount} override{overrideCount !== 1 ? 's' : ''} active
              </span>
              <button
                onClick={clearOverrides}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#ff6b6b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 500,
                }}
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
