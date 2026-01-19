import { useFlagsContext } from './useFlagsContext';
import { denormalizeFlags } from '../utils/normalize';

/**
 * Result of the DevTools hook
 */
export interface DevToolsResult {
  /** All flags as a simple object */
  flags: Record<string, boolean>;
  /** Current overrides */
  overrides: Record<string, boolean>;
  /** Set a single flag override */
  setOverride: (flagName: string, value: boolean) => void;
  /** Clear all overrides */
  clearOverrides: () => void;
  /** Check if a specific flag is overridden */
  isOverridden: (flagName: string) => boolean;
}

/**
 * Hook for DevTools functionality
 *
 * Provides access to flag overrides for development and testing
 *
 * @returns Object with flags and override controls
 *
 * @example
 * ```tsx
 * function FeatureFlagsDevPanel() {
 *   const { flags, overrides, setOverride, clearOverrides, isOverridden } = useDevTools();
 *
 *   return (
 *     <div className="devtools-panel">
 *       <h3>Feature Flags</h3>
 *       {Object.entries(flags).map(([name, value]) => (
 *         <div key={name}>
 *           <label>
 *             <input
 *               type="checkbox"
 *               checked={overrides[name] ?? value}
 *               onChange={(e) => setOverride(name, e.target.checked)}
 *             />
 *             {name}
 *             {isOverridden(name) && ' (overridden)'}
 *           </label>
 *         </div>
 *       ))}
 *       <button onClick={clearOverrides}>Clear All Overrides</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useDevTools(): DevToolsResult {
  const context = useFlagsContext();

  const flags = denormalizeFlags(context.flags);

  const isOverridden = (flagName: string): boolean => {
    return flagName in context.overrides;
  };

  return {
    flags,
    overrides: context.overrides,
    setOverride: context.setOverride,
    clearOverrides: context.clearOverrides,
    isOverridden,
  };
}
