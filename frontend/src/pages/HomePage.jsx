import { useNavigate } from 'react-router-dom'
import { Navbar } from '../components/Navbar'
import { HeroSection } from '../components/HeroSection'
import { FeaturesSection } from '../components/FeaturesSection'
import { HowItWorksSection } from '../components/HowItWorksSection'
import { ApplicationPreviewSlider } from '../components/ApplicationPreviewSlider'
import { CreativeVisualSection } from '../components/CreativeVisualSection'
import { FinalCtaSection } from '../components/FinalCtaSection'
import { Footer } from '../components/Footer'

export function HomePage() {
  const navigate = useNavigate()

  const handleOpenAccess = (mode) => {
    navigate(mode === 'login' ? '/login' : '/register')
  }

  return (
    <div className="min-h-screen bg-[#070A10] text-[#F4F6FA]">
      <Navbar onOpenAccess={handleOpenAccess} />
      <main>
        <HeroSection onOpenAccess={handleOpenAccess} />
        <FeaturesSection />
        <HowItWorksSection />
        <ApplicationPreviewSlider />
        <CreativeVisualSection />
        <FinalCtaSection onOpenAccess={handleOpenAccess} />
      </main>
      <Footer />
    </div>
  )
}
