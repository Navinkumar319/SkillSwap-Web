import React from 'react'
import Navbar from '../components/landing/Navbar'
import HeroSection from '../components/landing/HeroSection'
import HowItWorks from '../components/landing/HowItWorks'
import PopularSkills from '../components/landing/PopularSkills'
import WhySkillSwap from '../components/landing/WhySkillSwap'
import StatsSection from '../components/landing/StatsSection'
import Testimonials from '../components/landing/Testimonials'
import CTASection from '../components/landing/CTASection'
import Footer from '../components/landing/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <PopularSkills />
      <WhySkillSwap />
      <StatsSection />
      <Testimonials />
      <CTASection />
      <Footer />
    </div>
  )
}
