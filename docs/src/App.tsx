import { useState, useEffect } from 'react'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { Badge } from './components/ui/badge'
import {
  QuickStart,
  UseFeatureFlag,
  UseFeatureFlags,
  UseFeatureVariant,
  FlagsProviderDemo,
  FeatureComponent,
  FlagsComponent,
  FlagFormats,
  UserTargeting,
  ABTesting,
  HOCPattern,
  DevToolsDemo,
  TypeSafety,
} from './demos'

function App() {
  const [activeSection, setActiveSection] = useState('quick-start')

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id]')
      let currentSection = 'quick-start'

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= 100) {
          currentSection = section.id
        }
      })

      setActiveSection(currentSection)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold">
            React Flaggy
          </h1>
          <p className="text-xl text-foreground/70 max-w-2xl mx-auto">
            Modern, type-safe feature flag library for React with hooks, SSR support,
            percentage rollouts, and A/B testing
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Badge>Hooks API</Badge>
            <Badge>TypeScript</Badge>
            <Badge>SSR Support</Badge>
            <Badge>A/B Testing</Badge>
            <Badge>Zero Dependencies</Badge>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-8">
          <Sidebar activeSection={activeSection} />

          <main className="flex-1 space-y-12 max-w-4xl">
            {/* Quick Start */}
            <QuickStart />

            {/* Hooks Section */}
            <div className="space-y-8">
              <section id="hooks" className="scroll-mt-20">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-base border-2 border-border bg-main flex items-center justify-center text-sm shadow-shadow">
                    1
                  </span>
                  Hooks API
                </h2>
              </section>
              <UseFeatureFlag />
              <UseFeatureFlags />
              <UseFeatureVariant />
            </div>

            {/* Components Section */}
            <div className="space-y-8">
              <section id="components" className="scroll-mt-20">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-base border-2 border-border bg-main flex items-center justify-center text-sm shadow-shadow">
                    2
                  </span>
                  Components
                </h2>
              </section>
              <FlagsProviderDemo />
              <FeatureComponent />
              <FlagsComponent />
            </div>

            {/* Flag Formats */}
            <FlagFormats />

            {/* User Targeting */}
            <UserTargeting />

            {/* A/B Testing */}
            <ABTesting />

            {/* HOC Pattern */}
            <HOCPattern />

            {/* DevTools */}
            <DevToolsDemo />

            {/* TypeScript */}
            <TypeSafety />

            {/* Footer */}
            <footer className="border-t-2 border-border pt-8 mt-16 text-center text-sm text-foreground/70">
              <p className="mt-2">
                <a
                  href="https://github.com/nachodd/react-flaggy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-foreground"
                >
                  GitHub
                </a>
                {' · '}
                <a
                  href="https://www.npmjs.com/package/react-flaggy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-foreground"
                >
                  npm
                </a>
                {' · '}
                <a
                  href="https://github.com/nachodd/react-flaggy/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-foreground"
                >
                  MIT License
                </a>
              </p>
            </footer>
          </main>
        </div>
      </div>
    </div>
  )
}

export default App
