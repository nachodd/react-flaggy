import { useState } from 'react'
import { FlagsProvider, useFeatureFlag } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'

function DemoContent() {
  const hasPremium = useFeatureFlag('premiumFeature')

  return (
    <div className="w-full text-center space-y-4">
      <Badge variant={hasPremium ? 'success' : 'error'} className="text-base px-4 py-2">
        {hasPremium ? 'Premium Feature Enabled!' : 'Premium Feature Disabled'}
      </Badge>
      {hasPremium && (
        <div className="p-4 rounded-base border-2 border-border bg-green-100">
          <p className="font-medium">Welcome, Premium User!</p>
          <p className="text-sm text-foreground/70">You have access to exclusive features.</p>
        </div>
      )}
    </div>
  )
}

export function UserTargeting() {
  const [userId, setUserId] = useState('user-123')
  const [email, setEmail] = useState('john@company.com')
  const [plan, setPlan] = useState('premium')

  const flags = {
    premiumFeature: {
      enabled: true,
      rollout: {
        percentage: 20,
        userIds: ['vip-user', 'test-user'],
        emailDomains: ['@company.com'],
        attributes: {
          plan: ['premium', 'enterprise'],
        },
      },
    },
  }

  const user = {
    id: userId,
    email,
    attributes: { plan },
  }

  const code = `const flags = {
  premiumFeature: {
    enabled: true,
    rollout: {
      percentage: 20,           // 20% of users
      userIds: ['vip-user'],    // Always enabled for these
      emailDomains: ['@company.com'],  // Company users
      attributes: {
        plan: ['premium', 'enterprise'], // By plan
      },
    },
  },
};

<FlagsProvider
  features={flags}
  user={{
    id: '${userId}',
    email: '${email}',
    attributes: { plan: '${plan}' },
  }}
>
  <App />
</FlagsProvider>`

  return (
    <DemoCard
      id="user-targeting"
      title="User Targeting & Rollouts"
      description="Target features to specific users with percentage rollouts, user IDs, email domains, and custom attributes."
      code={code}
      controls={
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="targetUserId" className="shrink-0">User ID:</Label>
            <Input
              id="targetUserId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-28"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="targetEmail" className="shrink-0">Email:</Label>
            <Input
              id="targetEmail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-40"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="targetPlan" className="shrink-0">Plan:</Label>
            <div className="flex gap-1">
              {['free', 'basic', 'premium', 'enterprise'].map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={plan === p ? 'default' : 'neutral'}
                  onClick={() => setPlan(p)}
                >
                  {p}
                </Button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <FlagsProvider features={flags} user={user}>
        <DemoContent />
      </FlagsProvider>
    </DemoCard>
  )
}
