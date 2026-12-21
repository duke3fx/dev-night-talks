import { AboutSection } from "@/components/landing/AboutSection"
import { AgendaPreviewSection } from "@/components/landing/AgendaPreviewSection"
import { EventsSection } from "@/components/landing/EventsSection"
import { FaqSection } from "@/components/landing/FaqSection"
import { FinalCtaSection } from "@/components/landing/FinalCtaSection"
import { HeroSection } from "@/components/landing/HeroSection"
import { PartnersSection } from "@/components/landing/PartnersSection"
import { SiteFooter } from "@/components/landing/SiteFooter"
import { SiteHeader } from "@/components/landing/SiteHeader"
import { UpcomingEventSection } from "@/components/landing/UpcomingEventSection"
import { Layout } from "@/components/layout/Layout"
import { MainContent } from "@/components/layout/MainContent"

export default function Landing() {
  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-col gap-24 sm:gap-32">
        <HeroSection />
        <AboutSection />
        <UpcomingEventSection />
        <EventsSection />
        <AgendaPreviewSection />
        <FaqSection />
        <PartnersSection />
        <FinalCtaSection />
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}
