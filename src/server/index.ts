import { FeatureFlags } from '../types';

/**
 * Hydrate flags from a window variable (for SSR)
 *
 * Reads feature flags from a global window variable to ensure
 * consistent flag values between server and client renders,
 * preventing hydration mismatches.
 *
 * @param windowKey - Key to read from window object
 * @returns Feature flags or null if not available
 *
 * @example
 * ```tsx
 * // In _app.tsx (Next.js)
 * const flags = hydrateFlags('__FEATURE_FLAGS__');
 *
 * <FlagsProvider features={flags || defaultFlags}>
 *   <Component {...pageProps} />
 * </FlagsProvider>
 * ```
 */
export function hydrateFlags(windowKey: string = '__FEATURE_FLAGS__'): FeatureFlags | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const flags = (window as any)[windowKey];
    if (flags === undefined || flags === null) {
      return null;
    }
    return flags;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[FeatureFlags] Failed to hydrate flags:', error);
    }
    return null;
  }
}

/**
 * Serialize flags for injection into HTML (for SSR)
 *
 * Creates a script tag that injects flags into the window object
 * before React hydration occurs.
 *
 * @param flags - Feature flags to serialize
 * @param windowKey - Key to use on window object
 * @returns Script tag HTML string
 *
 * @example
 * ```tsx
 * // In _document.tsx (Next.js)
 * import Document, { Html, Head, Main, NextScript } from 'next/document';
 *
 * class MyDocument extends Document {
 *   static async getInitialProps(ctx) {
 *     const flags = await fetchFeatureFlags(ctx.req);
 *     return { flags };
 *   }
 *
 *   render() {
 *     return (
 *       <Html>
 *         <Head>
 *           <script
 *             dangerouslySetInnerHTML={{
 *               __html: serializeFlagsForSSR(this.props.flags)
 *             }}
 *           />
 *         </Head>
 *         <body>
 *           <Main />
 *           <NextScript />
 *         </body>
 *       </Html>
 *     );
 *   }
 * }
 * ```
 */
export function serializeFlagsForSSR(
  flags: FeatureFlags,
  windowKey: string = '__FEATURE_FLAGS__'
): string {
  try {
    // Escape for safe injection into HTML
    const json = JSON.stringify(flags)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');

    return `window.${windowKey} = ${json};`;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[FeatureFlags] Failed to serialize flags for SSR:', error);
    }
    return `window.${windowKey} = {};`;
  }
}

/**
 * Create flags from server context (e.g., request headers, cookies)
 *
 * Helper function to extract and process feature flags on the server
 *
 * @param context - Server context (e.g., Next.js context)
 * @returns Feature flags
 *
 * @example
 * ```tsx
 * // In getServerSideProps (Next.js)
 * export async function getServerSideProps(context) {
 *   const flags = createServerFlags({
 *     req: context.req,
 *     // Custom logic
 *     defaultFlags: { feature1: true },
 *     getUserFlags: async (req) => {
 *       const userId = getUserIdFromCookie(req);
 *       return fetchUserFlags(userId);
 *     }
 *   });
 *
 *   return {
 *     props: {
 *       flags
 *     }
 *   };
 * }
 * ```
 */
export async function createServerFlags(options: {
  req?: any;
  defaultFlags?: FeatureFlags;
  getUserFlags?: (req: any) => Promise<FeatureFlags>;
  mergeFlags?: (defaults: FeatureFlags, userFlags: FeatureFlags) => FeatureFlags;
}): Promise<FeatureFlags> {
  const { req, defaultFlags = {}, getUserFlags, mergeFlags } = options;

  let flags: FeatureFlags = defaultFlags;

  // Fetch user-specific flags if provided
  if (getUserFlags && req) {
    try {
      const userFlags = await getUserFlags(req);

      // Merge flags if custom merge function provided
      if (mergeFlags) {
        flags = mergeFlags(defaultFlags, userFlags);
      } else {
        // Simple merge (user flags override defaults)
        if (typeof flags === 'object' && !Array.isArray(flags) && typeof userFlags === 'object' && !Array.isArray(userFlags)) {
          flags = { ...flags, ...userFlags };
        } else {
          flags = userFlags;
        }
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[FeatureFlags] Failed to fetch user flags:', error);
      }
      // Fall back to default flags on error
    }
  }

  return flags;
}

/**
 * SSR-safe hook wrapper
 * Returns false during SSR, actual value on client
 *
 * Use this to prevent hydration mismatches when flag values
 * might differ between server and client
 *
 * @param getValue - Function to get the actual value
 * @param ssrDefault - Default value to use during SSR
 * @returns Value (default during SSR, actual on client)
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isEnabled = useSSRSafe(
 *     () => useFeatureFlag('clientOnlyFeature'),
 *     false // Default to false during SSR
 *   );
 *
 *   return isEnabled ? <Feature /> : <Fallback />;
 * }
 * ```
 */
export function useSSRSafe<T>(getValue: () => T, ssrDefault: T): T {
  // This is a placeholder - actual implementation would use useEffect
  // Users should implement this pattern in their own code if needed
  if (typeof window === 'undefined') {
    return ssrDefault;
  }
  return getValue();
}
