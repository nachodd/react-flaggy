import { useFlagsContext } from './useFlagsContext';
import { NormalizedFlags } from '../types';

/**
 * Result of the flags loader hook
 */
export interface FlagsLoaderResult {
  /** All normalized flags */
  flags: NormalizedFlags;
  /** Whether flags are currently loading */
  isLoading: boolean;
  /** Error if flag loading failed */
  error: Error | null;
  /** Function to refresh flags from source */
  refresh: () => Promise<void>;
  /** Function to update flags programmatically */
  updateFlags: (
    updater: any | ((prev: NormalizedFlags) => any)
  ) => void;
}

/**
 * Hook to access flag loading functionality
 *
 * Provides access to:
 * - flags: Current flags
 * - isLoading: Loading state
 * - error: Any loading errors
 * - refresh: Manually refresh flags
 * - updateFlags: Update flags programmatically
 *
 * @returns Object with flags and control functions
 *
 * @example
 * ```tsx
 * function FlagsManager() {
 *   const { flags, isLoading, error, refresh, updateFlags } = useFlagsLoader();
 *
 *   const enableBeta = () => {
 *     updateFlags({ betaFeatures: true });
 *   };
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <div>
 *       <button onClick={refresh}>Refresh Flags</button>
 *       <button onClick={enableBeta}>Enable Beta</button>
 *       <div>Loaded {flags.size} flags</div>
 *     </div>
 *   );
 * }
 * ```
 */
export function useFlagsLoader(): FlagsLoaderResult {
  const context = useFlagsContext();

  return {
    flags: context.flags,
    isLoading: context.isLoading,
    error: context.error,
    refresh: context.refresh,
    updateFlags: context.updateFlags,
  };
}
