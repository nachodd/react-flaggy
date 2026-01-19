import { useState } from 'react'
import { FlagsProvider, useFeatureVariant } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

function PricingCard() {
  const { variant, value } = useFeatureVariant('pricingExperiment')

  const config = value as {
    price: string
    cta: string
    highlight: boolean
    color: string
  } | undefined

  return (
    <div
      className="p-6 rounded-base border-2 border-border text-center space-y-4 transition-all"
      style={{ backgroundColor: config?.color || '#fff' }}
    >
      <Badge>{variant || 'control'}</Badge>
      <div className="text-3xl font-bold">{config?.price || '$9.99'}/mo</div>
      <button
        className={`w-full py-2 px-4 rounded-base border-2 border-border font-bold transition-all ${
          config?.highlight
            ? 'bg-main text-main-foreground shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none'
            : 'bg-secondary-background'
        }`}
      >
        {config?.cta || 'Subscribe'}
      </button>
    </div>
  )
}

function VariantDistribution({ userId }: { userId: string }) {
  const { variant } = useFeatureVariant('pricingExperiment')

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-mono text-foreground/70">{userId}:</span>
      <Badge
        variant={
          variant === 'control'
            ? 'neutral'
            : variant === 'discount'
            ? 'success'
            : 'default'
        }
      >
        {variant}
      </Badge>
    </div>
  )
}

export function ABTesting() {
  const [userId, setUserId] = useState('user-123')

  const flags = {
    pricingExperiment: {
      enabled: true,
      variants: [
        {
          name: 'control',
          weight: 34,
          value: { price: '$9.99', cta: 'Subscribe', highlight: false, color: '#fff' },
        },
        {
          name: 'discount',
          weight: 33,
          value: { price: '$7.99', cta: 'Get 20% Off!', highlight: true, color: '#dcfce7' },
        },
        {
          name: 'urgency',
          weight: 33,
          value: { price: '$9.99', cta: 'Subscribe Now - Limited!', highlight: true, color: '#fef3c7' },
        },
      ],
    },
  }

  const code = `const flags = {
  pricingExperiment: {
    enabled: true,
    variants: [
      {
        name: 'control',
        weight: 34,
        value: { price: '$9.99', cta: 'Subscribe' },
      },
      {
        name: 'discount',
        weight: 33,
        value: { price: '$7.99', cta: 'Get 20% Off!' },
      },
      {
        name: 'urgency',
        weight: 33,
        value: { price: '$9.99', cta: 'Subscribe Now!' },
      },
    ],
  },
};

function PricingCard() {
  const { variant, value } = useFeatureVariant('pricingExperiment');

  return (
    <div>
      <div className="price">{value?.price}</div>
      <button>{value?.cta}</button>
    </div>
  );
}`

  // Generate sample user IDs to show distribution
  const sampleUsers = ['alice', 'bob', 'charlie', 'david', 'eve']

  return (
    <DemoCard
      id="ab-testing"
      title="A/B Testing"
      description="Run experiments with weighted variants. Users are deterministically assigned to variants based on their ID."
      code={code}
      controls={
        <div className="flex items-center gap-2">
          <Label htmlFor="abUserId" className="shrink-0">User ID:</Label>
          <Input
            id="abUserId"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-32"
            placeholder="user-123"
          />
        </div>
      }
    >
      <div className="w-full space-y-6">
        <FlagsProvider features={flags} user={{ id: userId }}>
          <div className="max-w-xs mx-auto">
            <PricingCard />
          </div>
        </FlagsProvider>

        <div className="border-t-2 border-border pt-4">
          <p className="text-sm text-foreground/70 mb-3">
            Variant distribution for different users:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {sampleUsers.map((uid) => (
              <FlagsProvider key={uid} features={flags} user={{ id: uid }}>
                <VariantDistribution userId={uid} />
              </FlagsProvider>
            ))}
          </div>
        </div>
      </div>
    </DemoCard>
  )
}
