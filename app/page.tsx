import { Hero } from '@/components/hero'
import { Features } from '@/components/features'
import { SimpleLanguageSwitcher } from '@/components/simple-language-switcher'

export default function HomePage() {
  return (
    <main>
      <div className="absolute top-4 right-4 z-50">
        <SimpleLanguageSwitcher />
      </div>
      <Hero />
      <Features />
    </main>
  )
}