import React from 'react';
import { AppStep } from '../types';
import { STAGING_STYLES, SHOWCASE_IMAGES, ITEMS_PER_VIEW, MAX_INDEX } from '../constants';
import { StyleCard } from './StyleCard';

interface LandingPageProps {
  step: AppStep;
  state: {
    selectedStyle: { id: string; name: string; thumbnail: string } | null;
  };
  activeCarouselIndex: number;
  setActiveCarouselIndex: (index: number) => void;
  handleUseStyleFromCarousel: (styleId: string) => void;
  setStep: (step: AppStep) => void;
  setShowOnboarding: (show: boolean) => void;
  setOnboardingStep: (step: number) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  step,
  state,
  activeCarouselIndex,
  setActiveCarouselIndex,
  handleUseStyleFromCarousel,
  setStep,
  setShowOnboarding,
  setOnboardingStep,
}) => {
  if (step !== AppStep.LANDING) return null;

  return (
    <>
      {/* Cinematic Hero */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="hero-image" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1600596542815-ffaf4c1c44d0?auto=format&fit=crop&q=80&w=1920)' }} />
        <div className="hero-overlay" />
        <div className="hero-content container relative z-10 px-6">
          <div className="max-w-4xl animate-fade-in-up">
            <div className="inline-flex items-center gap-3 px-4 py-2 mb-8 bg-bg/80 backdrop-blur border border-border rounded-full animate-fade-in stagger-1">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-xs font-semibold tracking-widest uppercase text-fg-muted">Virtual Staging Reimagined</span>
            </div>
            <h1 className="font-display text-7xl md:text-9xl leading-[0.92] mb-8 text-balance animate-fade-in-up stagger-2">
              Transform Empty<br />
              <span className="gradient-text">Listings Into Sales</span>
            </h1>
            <p className="text-xl md:text-2xl text-fg-muted max-w-2xl mb-12 leading-relaxed animate-fade-in-up stagger-3">
              AI-powered virtual staging and cinematic video tours that convert browsers into buyers. Professional results in minutes, not days.
            </p>
            <div className="flex flex-wrap items-center gap-4 animate-fade-in-up stagger-4">
              <button 
                onClick={() => setStep(AppStep.UPLOAD)}
                className="btn btn--primary px-10 py-5 text-lg"
              >
                Start Free Project
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
              </button>
              <button 
                onClick={() => { setShowOnboarding(true); setOnboardingStep(0); }}
                className="btn btn--secondary px-10 py-5 text-lg"
              >
                How It Works
              </button>
            </div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-fg-subtle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
          </svg>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-16 border-t border-border">
        <div className="container">
          <p className="text-center text-fg-subtle text-sm font-medium tracking-widest uppercase mb-12">Trusted by Industry Leaders</p>
          <div className="flex flex-wrap items-center justify-center gap-16 md:gap-24 opacity-40 hover:opacity-100 transition-opacity duration-500">
            <svg className="h-8" viewBox="0 0 100 30"><text x="50" y="22" text-anchor="middle" font-family="Anton" font-size="24" fill="currentColor">BBC</text></svg>
            <svg className="h-8" viewBox="0 0 180 30"><text x="90" y="22" text-anchor="middle" font-family="Anton" font-size="24" fill="currentColor">VAYNERMEDIA</text></svg>
            <svg className="h-8" viewBox="0 0 120 30"><text x="60" y="22" text-anchor="middle" font-family="Anton" font-size="24" fill="currentColor">L'ORÉAL</text></svg>
            <svg className="h-8" viewBox="0 0 160 30"><text x="80" y="22" text-anchor="middle" font-family="Anton" font-size="24" fill="currentColor">UNIVERSAL MUSIC</text></svg>
            <svg className="h-8" viewBox="0 0 100 30"><text x="50" y="22" text-anchor="middle" font-family="Anton" font-size="24" fill="currentColor">TIKTOK</text></svg>
            <svg className="h-8" viewBox="0 0 120 30"><text x="60" y="22" text-anchor="middle" font-family="Anton" font-size="24" fill="currentColor">WONDERLAND</text></svg>
          </div>
        </div>
      </section>

      {/* Bento Grid - Staging Gallery */}
      <section className="py-24 scroll-reveal">
        <div className="container">
          <div className="section-header flex items-center justify-between mb-12">
            <div>
              <h2 className="font-display text-5xl md:text-7xl mb-4">Staging Gallery</h2>
              <p className="text-fg-muted text-lg">Select a style to start with an instant design template.</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setActiveCarouselIndex((prev) => (prev === 0 ? MAX_INDEX : prev - 1))}
                className="p-3 rounded-full border border-border hover:bg-bg-elevated hover:border-border-hover transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
              </button>
              <button 
                onClick={() => setActiveCarouselIndex((prev) => (prev >= MAX_INDEX ? 0 : prev + 1))}
                className="p-3 rounded-full border border-border hover:bg-bg-elevated hover:border-border-hover transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem]">
            <div 
              className="flex transition-transform duration-1000 ease-out"
              style={{ transform: `translateX(-${activeCarouselIndex * (100 / ITEMS_PER_VIEW)}%)` }}
            >
              {SHOWCASE_IMAGES.map((img, i) => (
                <div key={i} className="px-4 flex-shrink-0 w-full md:w-1/3">
                  <div className="group relative aspect-[3/4] bg-bg-elevated rounded-[2rem] overflow-hidden border border-border transition-all duration-500 hover:scale-[1.02] hover:border-primary/50">
                    <img src={img.url} alt={img.label} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute inset-x-0 bottom-0 p-8 flex flex-col items-start translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      <span className="text-primary font-bold text-xs tracking-widest uppercase mb-1">Inspiration</span>
                      <h3 className="font-display text-2xl md:text-3xl mb-5">{img.label}</h3>
                      <button 
                        onClick={() => handleUseStyleFromCarousel(img.styleId)}
                        className="w-full py-4 bg-white text-bg rounded-2xl font-bold text-sm hover:bg-primary hover:text-bg transition-all shadow-xl flex items-center justify-center group-btn"
                      >
                        Use This Style
                        <svg className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-center mt-10 space-x-3">
            {Array.from({ length: MAX_INDEX + 1 }).map((_, i) => (
              <button 
                key={i} 
                onClick={() => setActiveCarouselIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === activeCarouselIndex ? 'w-10 bg-primary' : 'w-2 bg-border hover:bg-border-hover'}`}
              ></button>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 border-t border-border scroll-reveal">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="font-display text-5xl md:text-7xl mb-4">Why VP Stager?</h2>
            <p className="text-fg-muted text-xl max-w-2xl mx-auto">Built for professionals who demand quality and speed.</p>
          </div>
          <div className="bento">
            <div className="bento__hero p-10 flex flex-col justify-center">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 .5h5l-1-.5L9 20l-.75-3"/></svg>
              </div>
              <h3 className="font-display text-3xl md:text-4xl mb-4">AI-Powered Precision</h3>
              <p className="text-fg-muted text-lg leading-relaxed mb-8">Our vision model analyzes room dimensions, lighting, and architecture to place furniture with photorealistic accuracy.</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">Architecture Preserved</span>
                <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">Correct Scale</span>
                <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">Lighting Matched</span>
              </div>
            </div>
            
            <div className="card flex flex-col justify-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
              </div>
              <h3 className="font-display text-2xl mb-2">Cinematic Video Tours</h3>
              <p className="text-fg-muted">Generate smooth 4K walkthroughs from a single staged image. Professional camera movement, zero effort.</p>
            </div>
            
            <div className="card flex flex-col justify-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>
              </div>
              <h3 className="font-display text-2xl mb-2">5 Curated Styles</h3>
              <p className="text-fg-muted">Modern, Scandinavian, Industrial, Traditional, Boho — designed by interior experts for every listing type.</p>
            </div>
            
            <div className="card flex flex-col justify-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <h3 className="font-display text-2xl mb-2">Instant Results</h3>
              <p className="text-fg-muted">From upload to download in under 2 minutes. No waiting, no revisions, no back-and-forth.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-border scroll-reveal">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-5xl md:text-7xl mb-6">Ready to Transform Your Listings?</h2>
            <p className="text-fg-muted text-xl mb-10">Join thousands of agents closing deals faster with VP Stager.</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button 
                onClick={() => setStep(AppStep.UPLOAD)}
                className="btn btn--primary px-10 py-5 text-lg"
              >
                Start Free — 5 Images Included
              </button>
              <button 
                onClick={() => setShowOnboarding(true)}
                className="btn btn--secondary px-10 py-5 text-lg"
              >
                View Plans
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 border-t border-border scroll-reveal">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="font-display text-5xl md:text-7xl mb-6">Simple, Transparent Pricing</h2>
            <p className="text-xl text-fg-muted max-w-2xl mx-auto leading-relaxed">
              Choose the plan that fits your business. No hidden fees. Cancel anytime.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};