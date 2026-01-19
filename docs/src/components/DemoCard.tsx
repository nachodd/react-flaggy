import { ReactNode } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card'
import { CodeBlock } from './CodeBlock'

interface DemoCardProps {
  id: string
  title: string
  description?: string
  code: string
  children: ReactNode
  controls?: ReactNode
}

export function DemoCard({ id, title, description, code, children, controls }: DemoCardProps) {
  return (
    <section id={id} className="scroll-mt-20">
      <Card className="overflow-hidden">
        <CardHeader className="bg-main/10">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {controls && (
            <div className="flex flex-wrap gap-4 items-center p-4 rounded-base border-2 border-border bg-background">
              <span className="text-sm font-medium text-foreground/70">Controls:</span>
              {controls}
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium mb-2 text-foreground/70">Code</h4>
              <CodeBlock code={code} />
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2 text-foreground/70">Result</h4>
              <div className="rounded-base border-2 border-border bg-background p-4 min-h-[120px] flex items-center justify-center">
                {children}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
