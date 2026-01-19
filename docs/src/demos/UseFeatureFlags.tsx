import { useState } from 'react'
import { FlagsProvider, useFeatureFlags } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

function DemoContent() {
  const allFlags = useFeatureFlags()

  return (
    <div className="w-full space-y-2">
      <div className="text-sm font-medium text-foreground/70 mb-3">All flags object:</div>
      <div className="p-4 rounded-base border-2 border-border bg-foreground/5 font-mono text-sm">
        <pre>{JSON.stringify(allFlags, null, 2)}</pre>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        {Object.entries(allFlags).map(([key, value]) => (
          <Badge key={key} variant={value ? 'success' : 'error'}>
            {key}: {value ? 'true' : 'false'}
          </Badge>
        ))}
      </div>
    </div>
  )
}

export function UseFeatureFlags() {
  const [feature1, setFeature1] = useState(true)
  const [feature2, setFeature2] = useState(false)
  const [feature3, setFeature3] = useState(true)

  const flags = {
    feature1,
    feature2,
    feature3,
  }

  const code = `import { useFeatureFlags } from 'react-flaggy';

function FlagsList() {
  const allFlags = useFeatureFlags();

  // Returns: { feature1: true, feature2: false, ... }

  return (
    <ul>
      {Object.entries(allFlags).map(([name, enabled]) => (
        <li key={name}>
          {name}: {enabled ? 'ON' : 'OFF'}
        </li>
      ))}
    </ul>
  );
}`

  return (
    <DemoCard
      id="use-feature-flags"
      title="useFeatureFlags"
      description="Get all feature flags as a simple object. Useful for displaying flag status or bulk operations."
      code={code}
      controls={
        <>
          <div className="flex items-center gap-2">
            <Switch id="feature1" checked={feature1} onCheckedChange={setFeature1} />
            <Label htmlFor="feature1">feature1</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="feature2" checked={feature2} onCheckedChange={setFeature2} />
            <Label htmlFor="feature2">feature2</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="feature3" checked={feature3} onCheckedChange={setFeature3} />
            <Label htmlFor="feature3">feature3</Label>
          </div>
        </>
      }
    >
      <FlagsProvider features={flags}>
        <DemoContent />
      </FlagsProvider>
    </DemoCard>
  )
}
