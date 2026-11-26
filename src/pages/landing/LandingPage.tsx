import { BeveragePortfolio } from '@/components/landing/BeveragePortfolio'
import { BenefitsStrip } from '@/components/landing/BenefitsStrip'
import { EquipmentCatalog } from '@/components/landing/EquipmentCatalog'
import { FinalCta } from '@/components/landing/FinalCta'
import { HelpCenter } from '@/components/landing/HelpCenter'
import { Hero } from '@/components/landing/Hero'
import { StepsSection } from '@/components/landing/StepsSection'
import { SupportWidget } from '@/components/landing/SupportWidget'
import { TerritorySection } from '@/components/landing/TerritorySection'
import { VisibilitySection } from '@/components/landing/VisibilitySection'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { RequestModalProvider } from '@/components/request/RequestModalProvider'

export function LandingPage() {
  return (
    <RequestModalProvider>
      <div className="overflow-x-hidden bg-white">
        <SiteHeader />
        <main>
          <Hero />
          <BenefitsStrip />
          <EquipmentCatalog />
          <StepsSection />
          <HelpCenter />
          <BeveragePortfolio />
          <VisibilitySection />
          <TerritorySection />
          <FinalCta />
        </main>
        <SiteFooter />
        <SupportWidget />
      </div>
    </RequestModalProvider>
  )
}
