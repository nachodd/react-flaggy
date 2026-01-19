import { useState } from 'react'
import { FlagsProvider, useFeatureVariant } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'

function DemoContent() {
  const { enabled, variant, value } = useFeatureVariant('buttonExperiment')

  const buttonStyle = value as { color?: string; text?: string } | undefined

  return (
    <div className="space-y-4 w-full">
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="p-2 rounded-base border-2 border-border bg-secondary-background">
          <span className="text-foreground/70">enabled:</span>
          <Badge variant={enabled ? 'success' : 'error'} className="ml-2">
            {String(enabled)}
          </Badge>
        </div>
        <div className="p-2 rounded-base border-2 border-border bg-secondary-background">
          <span className="text-foreground/70">variant:</span>
          <span className="ml-2 font-medium">{variant || 'null'}</span>
        </div>
        <div className="p-2 rounded-base border-2 border-border bg-secondary-background overflow-hidden">
          <span className="text-foreground/70">value:</span>
          <span className="ml-2 font-mono text-xs break-all">{JSON.stringify(value)}</span>
        </div>
      </div>

      {enabled && (
        <div className="flex justify-center p-4">
          <button
            className="px-6 py-3 rounded-base border-2 border-border font-bold shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all"
            style={{ backgroundColor: buttonStyle?.color || '#88aaee' }}
          >
            {buttonStyle?.text || 'Click Me'}
          </button>
        </div>
      )}
    </div>
  )
}

export function UseFeatureVariant() {
  const [enabled, setEnabled] = useState(true)
  const [userId, setUserId] = useState('user-123')

  const flags = {
    buttonExperiment: {
      enabled,
      variants: [
        { name: 'control', weight: 33, value: { color: '#88aaee', text: 'Buy Now' } },
        { name: 'variant-a', weight: 33, value: { color: '#22c55e', text: 'Get Started' } },
        { name: 'variant-b', weight: 34, value: { color: '#f97316', text: 'Try Free' } },
      ],
    },
  }

  const code = `import { useFeatureVariant } from 'react-flaggy';

const flags = {
  buttonExperiment: {
    enabled: true,
    variants: [
      { name: 'control', weight: 33, value: { color: '#88aaee', text: 'Buy Now' } },
      { name: 'variant-a', weight: 33, value: { color: '#22c55e', text: 'Get Started' } },
      { name: 'variant-b', weight: 34, value: { color: '#f97316', text: 'Try Free' } },
    ],
  },
};

function CTAButton() {
  const { enabled, variant, value } = useFeatureVariant('buttonExperiment');

  if (!enabled) return null;

  return (
    <button style={{ backgroundColor: value?.color }}>
      {value?.text}
    </button>
  );
}`

  return (
    <DemoCard
      id="use-feature-variant"
      title="useFeatureVariant"
      description="A/B testing hook that returns the selected variant and its value. Variants are deterministically assigned based on user ID."
      code={code}
      controls={
        <>
          <div className="flex items-center gap-2">
            <Switch id="experimentEnabled" checked={enabled} onCheckedChange={setEnabled} />
            <Label htmlFor="experimentEnabled">Enabled</Label>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="userId" className="shrink-0">User ID:</Label>
            <Input
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-32"
              placeholder="user-123"
            />
          </div>
        </>
      }
    >
      <FlagsProvider features={flags} user={{ id: userId }}>
        <DemoContent />
      </FlagsProvider>
    </DemoCard>
  )
}
