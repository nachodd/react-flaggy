import { useState } from 'react'
import { FlagsProvider, useFeatureFlags } from 'react-flaggy'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs'
import { Badge } from '../components/ui/badge'
import { CodeBlock } from '../components/CodeBlock'

function DemoContent() {
  const flags = useFeatureFlags()

  return (
    <div className="w-full space-y-2">
      <div className="text-sm font-medium text-foreground/70">Normalized flags:</div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(flags).map(([key, value]) => (
          <Badge key={key} variant={value ? 'success' : 'error'}>
            {key}
          </Badge>
        ))}
      </div>
    </div>
  )
}

const formats = {
  object: {
    label: 'Object',
    flags: {
      featureA: true,
      featureB: false,
      featureC: true,
    },
    code: `// Simple object format (recommended)
const flags = {
  featureA: true,
  featureB: false,
  featureC: true,
};`,
  },
  array: {
    label: 'String Array',
    flags: ['featureA', 'featureC'],
    code: `// String array (all enabled)
const flags = ['featureA', 'featureC'];`,
  },
  nested: {
    label: 'Nested',
    flags: {
      admin: {
        dashboard: true,
        settings: false,
      },
      beta: true,
    },
    code: `// Nested objects (flattened with '/')
const flags = {
  admin: {
    dashboard: true,
    settings: false,
  },
  beta: true,
};
// Access: useFeatureFlag('admin/dashboard')`,
  },
  arrayObjects: {
    label: 'Array Objects',
    flags: [
      { name: 'featureA', isActive: true },
      { name: 'featureB', isActive: false },
    ],
    code: `// Array of objects format
const flags = [
  { name: 'featureA', isActive: true },
  { name: 'featureB', isActive: false },
];`,
  },
  advanced: {
    label: 'Advanced',
    flags: {
      premium: {
        enabled: true,
        value: { tier: 'gold' },
        rollout: { percentage: 50 },
      },
    },
    code: `// Advanced config with rollouts
const flags = {
  premium: {
    enabled: true,
    value: { tier: 'gold' },
    rollout: { percentage: 50 },
  },
};`,
  },
}

export function FlagFormats() {
  const [activeFormat, setActiveFormat] = useState<keyof typeof formats>('object')

  return (
    <section id="flag-formats" className="scroll-mt-20">
      <Card className="overflow-hidden">
        <CardHeader className="bg-main/10">
          <CardTitle>Flag Formats</CardTitle>
          <CardDescription>The library accepts multiple input formats. All are normalized internally for consistent access.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs value={activeFormat} onValueChange={(v) => setActiveFormat(v as keyof typeof formats)}>
            <div className="overflow-x-auto">
              <TabsList className="w-max">
                {Object.entries(formats).map(([key, format]) => (
                  <TabsTrigger key={key} value={key}>
                    {format.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {Object.entries(formats).map(([key, format]) => (
              <TabsContent key={key} value={key}>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-foreground/70">Code</h4>
                    <CodeBlock code={format.code} language="typescript" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-foreground/70">Result</h4>
                    <div className="rounded-base border-2 border-border bg-background p-4">
                      <FlagsProvider features={format.flags}>
                        <DemoContent />
                      </FlagsProvider>
                    </div>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </section>
  )
}
