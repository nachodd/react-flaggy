import { useState } from 'react'
import { FlagsProvider, Flags } from 'react-flaggy'
import { DemoCard } from '../components/DemoCard'
import { Switch } from '../components/ui/switch'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'

export function FlagsComponent() {
  const [vipOnly, setVipOnly] = useState(true)
  const [adminOnly, setAdminOnly] = useState(true)

  const flags = [
    { name: 'vipOnly', isActive: vipOnly },
    { name: 'adminOnly', isActive: adminOnly },
  ]

  const code = `import { Flags } from 'react-flaggy';

const flags = [
  { name: 'vipOnly', isActive: true },
  { name: 'adminOnly', isActive: true },
];

// Single flag check
<Flags authorizedFlags={['vipOnly']}>
  <VIPContent />
</Flags>

// Multiple flags (any match)
<Flags authorizedFlags={['vipOnly', 'adminOnly']}>
  <Content />
</Flags>

// Exact match (all flags required)
<Flags
  authorizedFlags={['vipOnly', 'adminOnly']}
  exactFlags
>
  <AdminVIPContent />
</Flags>

// Render props
<Flags
  authorizedFlags={['vipOnly']}
  renderOn={() => <VIPContent />}
  renderOff={() => <RegularContent />}
/>`

  return (
    <DemoCard
      id="flags-component"
      title="Flags Component"
      description="Declarative component for conditional rendering. Supports multiple flags, exact matching, and render props."
      code={code}
      controls={
        <>
          <div className="flex items-center gap-2">
            <Switch id="vipOnly" checked={vipOnly} onCheckedChange={setVipOnly} />
            <Label htmlFor="vipOnly">vipOnly</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="adminOnly" checked={adminOnly} onCheckedChange={setAdminOnly} />
            <Label htmlFor="adminOnly">adminOnly</Label>
          </div>
        </>
      }
    >
      <FlagsProvider features={flags}>
        <div className="w-full space-y-4">
          <div className="p-3 rounded-base border-2 border-border bg-secondary-background">
            <span className="text-sm text-foreground/70 block mb-2">
              Single flag (vipOnly):
            </span>
            <Flags authorizedFlags={['vipOnly']}>
              <Badge variant="success">VIP Access Granted</Badge>
            </Flags>
            {!vipOnly && <Badge variant="error">No VIP Access</Badge>}
          </div>

          <div className="p-3 rounded-base border-2 border-border bg-secondary-background">
            <span className="text-sm text-foreground/70 block mb-2">
              Exact match (both required):
            </span>
            <Flags
              authorizedFlags={['vipOnly', 'adminOnly']}
              exactFlags
              renderOn={() => <Badge variant="success">Admin + VIP Access</Badge>}
              renderOff={() => <Badge variant="error">Missing permissions</Badge>}
            />
          </div>
        </div>
      </FlagsProvider>
    </DemoCard>
  )
}
