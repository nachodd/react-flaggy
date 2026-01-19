import { useState } from 'react'
import { FlagsProvider, useFeatureFlag, FeatureFlagsDevTools, useDevTools } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'

function DemoContent() {
  const feature1 = useFeatureFlag('feature1')
  const feature2 = useFeatureFlag('feature2')
  const feature3 = useFeatureFlag('feature3')

  const { overrides, clearOverrides, isOverridden } = useDevTools()

  return (
    <div className="w-full space-y-4">
      <div className="space-y-2">
        {[
          { name: 'feature1', value: feature1 },
          { name: 'feature2', value: feature2 },
          { name: 'feature3', value: feature3 },
        ].map(({ name, value }) => (
          <div
            key={name}
            className="flex items-center justify-between p-3 rounded-base border-2 border-border bg-secondary-background"
          >
            <div className="flex items-center gap-2">
              <span className="font-medium">{name}</span>
              {isOverridden(name) && (
                <Badge variant="default" className="text-[10px]">
                  overridden
                </Badge>
              )}
            </div>
            <Badge variant={value ? 'success' : 'error'}>
              {value ? 'ON' : 'OFF'}
            </Badge>
          </div>
        ))}
      </div>

      {Object.keys(overrides).length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-base border-2 border-border bg-main/10">
          <span className="text-sm">
            Active overrides: {Object.keys(overrides).length}
          </span>
          <Button size="sm" variant="neutral" onClick={clearOverrides}>
            Clear All
          </Button>
        </div>
      )}

      <p className="text-sm text-foreground/70 text-center">
        Use the DevTools panel in the bottom-right corner to override flags!
      </p>
    </div>
  )
}

export function DevToolsDemo() {
  const [showDevTools, setShowDevTools] = useState(true)

  const flags = {
    feature1: true,
    feature2: false,
    feature3: true,
  }

  const code = `import { FeatureFlagsDevTools } from 'react-flaggy';

<FlagsProvider
  features={flags}
  devTools={{
    enabled: true,
    allowUrlOverrides: true,      // ?ff_override=flag:true
    allowLocalStorageOverrides: true,
    storageKey: 'my-app-flags',   // Custom storage key
    onOverrideChange: (overrides) => {
      console.log('Overrides changed:', overrides);
    },
  }}
>
  <App />
  {process.env.NODE_ENV === 'development' && (
    <FeatureFlagsDevTools />
  )}
</FlagsProvider>

// Access DevTools programmatically
function MyComponent() {
  const { overrides, setOverride, clearOverrides, isOverridden } = useDevTools();

  return (
    <button onClick={() => setOverride('myFlag', true)}>
      Enable myFlag
    </button>
  );
}`

  return (
    <DemoCard
      id="devtools"
      title="DevTools"
      description="Built-in debug panel for overriding flags during development. Supports URL parameters and localStorage persistence."
      code={code}
      controls={
        <Button
          size="sm"
          variant={showDevTools ? 'default' : 'neutral'}
          onClick={() => setShowDevTools(!showDevTools)}
        >
          {showDevTools ? 'Hide' : 'Show'} DevTools Panel
        </Button>
      }
    >
      <FlagsProvider
        features={flags}
        devTools={{
          enabled: true,
          allowLocalStorageOverrides: true,
          storageKey: 'docs-demo-flags',
        }}
      >
        <DemoContent />
        {showDevTools && <FeatureFlagsDevTools />}
      </FlagsProvider>
    </DemoCard>
  )
}
