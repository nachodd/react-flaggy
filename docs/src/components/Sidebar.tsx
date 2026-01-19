import { cn } from '@/lib/utils'

interface SidebarProps {
  activeSection: string
}

const sections = [
  { id: 'quick-start', label: 'Quick Start' },
  { id: 'hooks', label: 'Hooks API', children: [
    { id: 'use-feature-flag', label: 'useFeatureFlag' },
    { id: 'use-feature-flags', label: 'useFeatureFlags' },
    { id: 'use-feature-variant', label: 'useFeatureVariant' },
  ]},
  { id: 'components', label: 'Components', children: [
    { id: 'flags-provider', label: 'FlagsProvider' },
    { id: 'feature-component', label: 'Feature' },
    { id: 'flags-component', label: 'Flags' },
  ]},
  { id: 'flag-formats', label: 'Flag Formats' },
  { id: 'user-targeting', label: 'User Targeting' },
  { id: 'ab-testing', label: 'A/B Testing' },
  { id: 'hoc-pattern', label: 'HOC Pattern' },
  { id: 'devtools', label: 'DevTools' },
  { id: 'typescript', label: 'TypeScript' },
]

export function Sidebar({ activeSection }: SidebarProps) {
  return (
    <aside className="w-64 shrink-0 hidden lg:block">
      <nav className="sticky top-20 space-y-1">
        <h2 className="font-bold text-sm mb-4 text-foreground/70 uppercase tracking-wide">Documentation</h2>
        {sections.map((section) => (
          <div key={section.id}>
            <a
              href={`#${section.id}`}
              className={cn(
                "block py-2 px-3 rounded-base text-sm font-medium transition-colors",
                activeSection === section.id
                  ? "bg-main text-main-foreground border-2 border-border"
                  : "hover:bg-secondary-background border-2 border-transparent"
              )}
            >
              {section.label}
            </a>
            {section.children && (
              <div className="ml-4 mt-1 space-y-1">
                {section.children.map((child) => (
                  <a
                    key={child.id}
                    href={`#${child.id}`}
                    className={cn(
                      "block py-1.5 px-3 rounded-base text-sm transition-colors",
                      activeSection === child.id
                        ? "bg-main/50 text-foreground font-medium"
                        : "text-foreground/70 hover:text-foreground hover:bg-secondary-background"
                    )}
                  >
                    {child.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}
