import React from "react";
import Header from "./components2/Header.jsx";
import Hero from "./components2/Hero.jsx";
import FeaturesSection from "./components2/FeaturesSection.jsx";
import HowItWorks from "./components2/HowItWorks.jsx";
import CTABanner from "./components2/CTABanner.jsx";
import Footer from "./components2/Footer.jsx";

export default function App() {
  return (
    <div>
      <Header />
      <Hero />
      <FeaturesSection />
      <HowItWorks />
      <CTABanner />
      <Footer />
    </div>
  );
}
