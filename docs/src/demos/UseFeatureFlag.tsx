import { useState } from 'react'
import { FlagsProvider, useFeatureFlag } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

function DemoContent() {
  const hasDarkMode = useFeatureFlag('darkMode')
  const hasNotifications = useFeatureFlag('notifications')
  const hasBetaFeatures = useFeatureFlag('betaFeatures')

  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between p-3 rounded-base border-2 border-border bg-secondary-background">
        <span className="font-medium">Dark Mode</span>
        <Badge variant={hasDarkMode ? 'success' : 'error'}>
          {hasDarkMode ? 'ON' : 'OFF'}
        </Badge>
      </div>
      <div className="flex items-center justify-between p-3 rounded-base border-2 border-border bg-secondary-background">
        <span className="font-medium">Notifications</span>
        <Badge variant={hasNotifications ? 'success' : 'error'}>
          {hasNotifications ? 'ON' : 'OFF'}
        </Badge>
      </div>
      <div className="flex items-center justify-between p-3 rounded-base border-2 border-border bg-secondary-background">
        <span className="font-medium">Beta Features</span>
        <Badge variant={hasBetaFeatures ? 'success' : 'error'}>
          {hasBetaFeatures ? 'ON' : 'OFF'}
        </Badge>
      </div>
    </div>
  )
}

export function UseFeatureFlag() {
  const [darkMode, setDarkMode] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [betaFeatures, setBetaFeatures] = useState(false)

  const flags = {
    darkMode,
    notifications,
    betaFeatures,
  }

  const code = `import { useFeatureFlag } from 'react-flaggy';

function Settings() {
  const hasDarkMode = useFeatureFlag('darkMode');
  const hasNotifications = useFeatureFlag('notifications');
  const hasBetaFeatures = useFeatureFlag('betaFeatures');

  return (
    <div>
      <Setting name="Dark Mode" enabled={hasDarkMode} />
      <Setting name="Notifications" enabled={hasNotifications} />
      <Setting name="Beta Features" enabled={hasBetaFeatures} />
    </div>
  );
}`

  return (
    <DemoCard
      id="use-feature-flag"
      title="useFeatureFlag"
      description="The primary hook for checking individual feature flags. Returns a boolean indicating if the flag is enabled."
      code={code}
      controls={
        <>
          <div className="flex items-center gap-2">
            <Switch id="darkMode" checked={darkMode} onCheckedChange={setDarkMode} />
            <Label htmlFor="darkMode">darkMode</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="notifications" checked={notifications} onCheckedChange={setNotifications} />
            <Label htmlFor="notifications">notifications</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="betaFeatures" checked={betaFeatures} onCheckedChange={setBetaFeatures} />
            <Label htmlFor="betaFeatures">betaFeatures</Label>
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
