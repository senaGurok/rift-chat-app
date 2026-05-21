// RISK: 🟢 LOW
import React, { useEffect } from 'react';
import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import StatsSection from '../components/landing/StatsSection';
import CTASection from '../components/landing/CTASection';
import LandingFooter from '../components/landing/LandingFooter';

interface LandingPageProps {
  onLoginClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick }) => {
  // Enable scrolling for landing page
  useEffect(() => {
    document.body.classList.add('landing-page');
    return () => {
      document.body.classList.remove('landing-page');
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30">
      {/* Skip to content - Accessibility */}
      <a
        href="#features"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:outline-none"
      >
        Ana içeriğe atla
      </a>

      {/* Navigation */}
      <LandingNavbar onLoginClick={onLoginClick} />

      {/* Hero Section */}
      <HeroSection onLoginClick={onLoginClick} />

      {/* Features Grid */}
      <FeaturesSection />

      {/* Stats / Social Proof */}
      <StatsSection />

      {/* Call to Action */}
      <CTASection onLoginClick={onLoginClick} />

      {/* Footer */}
      <LandingFooter />
    </div>
  );
};

export default LandingPage;