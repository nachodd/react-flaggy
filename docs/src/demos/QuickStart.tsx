import { useState } from 'react'
import { FlagsProvider, useFeatureFlag } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

function DemoContent() {
  const hasNewDashboard = useFeatureFlag('newDashboard')

  return (
    <div className="text-center space-y-3">
      <Badge variant={hasNewDashboard ? 'success' : 'error'}>
        {hasNewDashboard ? 'Feature Enabled' : 'Feature Disabled'}
      </Badge>
      <div className="text-lg font-medium">
        {hasNewDashboard ? (
          <span>Welcome to the New Dashboard!</span>
        ) : (
          <span>Using Legacy Dashboard</span>
        )}
      </div>
    </div>
  )
}

export function QuickStart() {
  const [newDashboard, setNewDashboard] = useState(true)

  const flags = {
    newDashboard,
  }

  const code = `import { FlagsProvider, useFeatureFlag } from 'react-flaggy';

const flags = {
  newDashboard: ${newDashboard},
};

function App() {
  return (
    <FlagsProvider features={flags}>
      <MyComponent />
    </FlagsProvider>
  );
}

function MyComponent() {
  const hasNewDashboard = useFeatureFlag('newDashboard');

  return hasNewDashboard
    ? <NewDashboard />
    : <LegacyDashboard />;
}`

  return (
    <DemoCard
      id="quick-start"
      title="Quick Start"
      description="Get started with feature flags in just a few lines of code. Toggle the flag to see the result change in real-time."
      code={code}
      controls={
        <div className="flex items-center gap-2">
          <Switch
            id="newDashboard"
            checked={newDashboard}
            onCheckedChange={setNewDashboard}
          />
          <Label htmlFor="newDashboard">newDashboard</Label>
        </div>
      }
    >
      <FlagsProvider features={flags}>
        <DemoContent />
      </FlagsProvider>
    </DemoCard>
  )
}
