import { useState, useCallback } from 'react'
import { FlagsProvider, useFeatureFlag, useFlagsContext } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'

function DemoContent() {
  const { isLoading, error, refresh } = useFlagsContext()
  const hasFeature = useFeatureFlag('asyncFeature')

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center gap-4">
        <Badge variant={isLoading ? 'neutral' : 'success'}>
          {isLoading ? 'Loading...' : 'Loaded'}
        </Badge>
        {error && <Badge variant="error">Error: {error.message}</Badge>}
      </div>

      <div className="p-4 rounded-base border-2 border-border bg-secondary-background">
        <span className="font-medium">asyncFeature:</span>
        <Badge variant={hasFeature ? 'success' : 'error'} className="ml-2">
          {hasFeature ? 'ON' : 'OFF'}
        </Badge>
      </div>

      <Button onClick={refresh} variant="neutral" size="sm">
        Refresh Flags
      </Button>
    </div>
  )
}

export function FlagsProviderDemo() {
  const [loadCount, setLoadCount] = useState(0)

  const loadFeatures = useCallback(async () => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))
    setLoadCount((c) => c + 1)
    return {
      asyncFeature: Math.random() > 0.5,
    }
  }, [])

  const code = `import { FlagsProvider, useFlagsContext } from 'react-flaggy';

function App() {
  const loadFeatures = async () => {
    const response = await fetch('/api/flags');
    return response.json();
  };

  return (
    <FlagsProvider
      loadFeatures={loadFeatures}
      refreshInterval={60000}  // Refresh every minute
      fallback={<Loading />}
      onFlagsLoaded={(flags) => console.log('Loaded:', flags)}
      onError={(error) => console.error('Error:', error)}
    >
      <MyApp />
    </FlagsProvider>
  );
}

function MyApp() {
  const { isLoading, error, refresh } = useFlagsContext();

  if (isLoading) return <Loading />;
  if (error) return <Error error={error} />;

  return (
    <div>
      <button onClick={refresh}>Refresh Flags</button>
      {/* Your app content */}
    </div>
  );
}`

  return (
    <DemoCard
      id="flags-provider"
      title="FlagsProvider"
      description="The root provider component. Supports async loading, auto-refresh, error handling, and SSR hydration."
      code={code}
      controls={
        <div className="flex items-center gap-2">
          <span className="text-sm text-foreground/70">Load count: {loadCount}</span>
        </div>
      }
    >
      <FlagsProvider
        loadFeatures={loadFeatures}
        fallback={
          <div className="text-center p-4">
            <Badge>Loading flags...</Badge>
          </div>
        }
      >
        <DemoContent />
      </FlagsProvider>
    </DemoCard>
  )
}
