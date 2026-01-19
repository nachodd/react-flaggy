import { useState } from 'react'
import { FlagsProvider, Feature } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

export function FeatureComponent() {
  const [newUI, setNewUI] = useState(true)

  const flags = {
    newUI,
  }

  const code = `import { Feature } from 'react-flaggy';

function App() {
  return (
    <Feature
      name="newUI"
      fallback={<LegacyUI />}
    >
      <NewUI />
    </Feature>
  );
}

// Or with render prop:
function App() {
  return (
    <Feature
      name="newUI"
      render={(enabled) => (
        enabled ? <NewUI /> : <LegacyUI />
      )}
    />
  );
}`

  return (
    <DemoCard
      id="feature-component"
      title="Feature Component"
      description="Declarative component for conditional rendering. Supports children, render props, and fallback content."
      code={code}
      controls={
        <div className="flex items-center gap-2">
          <Switch id="newUI" checked={newUI} onCheckedChange={setNewUI} />
          <Label htmlFor="newUI">newUI</Label>
        </div>
      }
    >
      <FlagsProvider features={flags}>
        <Feature
          name="newUI"
          fallback={
            <div className="p-4 rounded-base border-2 border-border bg-red-100 text-center">
              <Badge variant="error">Legacy UI</Badge>
              <p className="mt-2 text-sm">This is the old interface</p>
            </div>
          }
        >
          <div className="p-4 rounded-base border-2 border-border bg-green-100 text-center">
            <Badge variant="success">New UI</Badge>
            <p className="mt-2 text-sm">This is the shiny new interface!</p>
          </div>
        </Feature>
      </FlagsProvider>
    </DemoCard>
  )
}
