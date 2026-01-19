import { DemoCard } from '../components/DemoCard'
import { CodeBlock } from '../components/CodeBlock'

export function TypeSafety() {
  const code = `// feature-flags.d.ts
declare module 'react-flaggy' {
  export interface FeatureFlagNames {
    'newDashboard': true;
    'betaFeatures': true;
    'darkMode': true;
    'admin/settings': true;
  }
}

// Now TypeScript knows your flag names!
import { useFeatureFlag } from 'react-flaggy';

function MyComponent() {
  // ✅ Valid - TypeScript autocompletes flag names
  const hasDashboard = useFeatureFlag('newDashboard');
  const hasBeta = useFeatureFlag('betaFeatures');

  // ❌ Type Error - 'typo' is not a valid flag name
  const invalid = useFeatureFlag('typo');
  //                              ^^^^^
  // Argument of type '"typo"' is not assignable
  // to parameter of type 'keyof FeatureFlagNames'

  return <div>{/* ... */}</div>;
}`

  const exampleTypes = `// All exported types from the library
import type {
  // Core flag types
  FlagValue,           // boolean | string | number | object | null
  Flag,                // Named flag format { name, isActive }
  FeatureFlags,        // Union of all input formats
  FlagName,            // Type-safe flag name

  // User and targeting
  UserContext,         // { id, email?, attributes? }
  RolloutConfig,       // { percentage?, userIds?, emailDomains?, attributes? }

  // Variants
  Variant,             // { name, weight, value? }

  // Configuration
  FlagsProviderProps,
  FeatureProps,
  DevToolsConfig,
  AnalyticsConfig,
  WithFeatureFlagOptions,

  // Context
  FlagsContextValue,
  EvaluationContext,

  // Internal types (for advanced use)
  NormalizedFlag,
  NormalizedFlags,
  FlagEvaluationResult,
} from 'react-flaggy';`

  return (
    <DemoCard
      id="typescript"
      title="TypeScript Support"
      description="Full type safety with declaration merging for autocomplete and compile-time checking of flag names."
      code={code}
    >
      <div className="w-full space-y-6">
        <div>
          <h4 className="text-sm font-medium mb-2 text-foreground/70">
            Declaration Merging for Type-Safe Flag Names
          </h4>
          <div className="p-4 rounded-base border-2 border-border bg-green-100">
            <p className="text-sm mb-2">
              Create a <code className="bg-secondary-background px-1 rounded">feature-flags.d.ts</code> file in your project:
            </p>
            <ul className="text-sm space-y-1 list-disc list-inside text-foreground/80">
              <li>Get IDE autocomplete for flag names</li>
              <li>Catch typos at compile time</li>
              <li>Works with all hooks and components</li>
              <li>Optional - library works without it</li>
            </ul>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-2 text-foreground/70">
            Available Type Exports
          </h4>
          <CodeBlock code={exampleTypes} language="typescript" />
        </div>
      </div>
    </DemoCard>
  )
}
