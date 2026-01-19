import { useState } from 'react'
import { FlagsProvider, withFeatureFlag } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

// Sample components
function AdminDashboard() {
  return (
    <div className="p-4 rounded-base border-2 border-border bg-green-100 text-center">
      <Badge variant="success">Admin Dashboard</Badge>
      <p className="mt-2 text-sm">Welcome, Admin! Here's your special dashboard.</p>
    </div>
  )
}

function RegularDashboard() {
  return (
    <div className="p-4 rounded-base border-2 border-border bg-secondary-background text-center">
      <Badge variant="neutral">Regular Dashboard</Badge>
      <p className="mt-2 text-sm">Standard user view.</p>
    </div>
  )
}

// Create wrapped components with HOC
const ProtectedAdminDashboard = withFeatureFlag('adminAccess', {
  fallback: RegularDashboard,
})(AdminDashboard)

// Component that receives flag as prop
function FeatureAwareComponent({ hasFeature }: { hasFeature?: boolean }) {
  return (
    <div className="p-4 rounded-base border-2 border-border bg-secondary-background text-center">
      <span className="text-sm">Feature status passed as prop: </span>
      <Badge variant={hasFeature ? 'success' : 'error'}>
        {hasFeature ? 'Enabled' : 'Disabled'}
      </Badge>
    </div>
  )
}

const FeatureAwareWrapped = withFeatureFlag('betaFeature', {
  propName: 'hasFeature',
})(FeatureAwareComponent)

export function HOCPattern() {
  const [adminAccess, setAdminAccess] = useState(true)
  const [betaFeature, setBetaFeature] = useState(false)

  const flags = {
    adminAccess,
    betaFeature,
  }

  const code = `import { withFeatureFlag } from 'react-flaggy';

// Basic usage - show/hide component
const ProtectedAdmin = withFeatureFlag('adminAccess', {
  fallback: RegularDashboard,
})(AdminDashboard);

// Pass flag status as prop
const FeatureAware = withFeatureFlag('betaFeature', {
  propName: 'hasFeature',
})(MyComponent);

// With loading component
const AsyncFeature = withFeatureFlag('asyncFeature', {
  loadingComponent: Loading,
  fallback: Fallback,
})(Feature);

// Usage in JSX
function App() {
  return (
    <>
      <ProtectedAdmin />
      <FeatureAware />
    </>
  );
}`

  return (
    <DemoCard
      id="hoc-pattern"
      title="HOC Pattern"
      description="Higher-Order Component for wrapping components with feature flag logic. Supports fallbacks and prop injection."
      code={code}
      controls={
        <>
          <div className="flex items-center gap-2">
            <Switch id="adminAccess" checked={adminAccess} onCheckedChange={setAdminAccess} />
            <Label htmlFor="adminAccess">adminAccess</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="betaFeature" checked={betaFeature} onCheckedChange={setBetaFeature} />
            <Label htmlFor="betaFeature">betaFeature</Label>
          </div>
        </>
      }
    >
      <FlagsProvider features={flags}>
        <div className="w-full space-y-4">
          <div>
            <p className="text-sm text-foreground/70 mb-2">withFeatureFlag with fallback:</p>
            <ProtectedAdminDashboard />
          </div>
          <div>
            <p className="text-sm text-foreground/70 mb-2">withFeatureFlag with propName:</p>
            <FeatureAwareWrapped />
          </div>
        </div>
      </FlagsProvider>
    </DemoCard>
  )
}
