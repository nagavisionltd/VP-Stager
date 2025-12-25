
import React, { useState, useRef, useEffect } from 'react';
import { AppStep, StagingStyle, StagingState } from './types';
import { STAGING_STYLES, INITIAL_CREDITS, COST_STAGED_IMAGE, COST_STAGED_VIDEO } from './constants';
import { geminiService } from './services/geminiService';
import { Navigation } from './components/Navigation';
import { StyleCard } from './components/StyleCard';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [state, setState] = useState<StagingState>({
    originalImage: null,
    stagedImage: null,
    stagedVideoUrl: null,
    selectedStyle: null,
    credits: INITIAL_CREDITS,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingMessage, setProcessingMessage] = useState("");
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  
  // Ref for scrolling to result
  const resultRef = useRef<HTMLDivElement>(null);

  const SHOWCASE_IMAGES = [
    { label: 'Modern Living', styleId: 'modern', url: 'https://images.unsplash.com/photo-1567016432779-094069958ad5?auto=format&fit=crop&q=80&w=800' },
    { label: 'Scandinavian Bedroom', styleId: 'scandinavian', url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&q=80&w=800' },
    { label: 'Boho Workspace', styleId: 'bohemian', url: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&q=80&w=800' },
    { label: 'Industrial Urban', styleId: 'industrial', url: 'https://images.unsplash.com/photo-1515549832467-8783363e19b6?auto=format&fit=crop&q=80&w=800' },
    { label: 'Classic Library', styleId: 'traditional', url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&q=80&w=800' },
    { label: 'Minimal Lounge', styleId: 'modern', url: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=800' },
  ];

  const ITEMS_PER_VIEW = 3;
  const MAX_INDEX = Math.max(0, SHOWCASE_IMAGES.length - ITEMS_PER_VIEW);

  // Initialize onboarding check
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('stagedai_onboarding_seen');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  // Auto-play for carousel
  useEffect(() => {
    if (step === AppStep.LANDING) {
      const timer = setInterval(() => {
        setActiveCarouselIndex((prev) => (prev >= MAX_INDEX ? 0 : prev + 1));
      }, 7000);
      return () => clearInterval(timer);
    }
  }, [step, MAX_INDEX]);

  useEffect(() => {
    if (state.stagedImage && !isProcessing && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [state.stagedImage, isProcessing]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({ ...prev, originalImage: reader.result as string, stagedImage: null }));
        setStep(AppStep.STAGING);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseStyleFromCarousel = (styleId: string) => {
    const style = STAGING_STYLES.find(s => s.id === styleId);
    if (style) {
      setState(prev => ({ ...prev, selectedStyle: style }));
      setStep(AppStep.UPLOAD);
    }
  };

  const handleGenerateStaging = async () => {
    if (!state.originalImage || !state.selectedStyle) return;
    if (state.credits < COST_STAGED_IMAGE) {
      setError("Insufficient credits for staging.");
      return;
    }

    setIsProcessing(true);
    setProcessingMessage("AI is analyzing room architecture and placing furniture...");
    setError(null);

    try {
      const result = await geminiService.generateStagedImage(
        state.originalImage, 
        state.selectedStyle.promptSuffix
      );
      setState(prev => ({ 
        ...prev, 
        stagedImage: result,
        credits: prev.credits - COST_STAGED_IMAGE 
      }));
      setIsProcessing(false);
    } catch (err: any) {
      setError("Failed to generate staged image. Please try again.");
      setIsProcessing(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!state.stagedImage || !state.selectedStyle) return;
    
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }

    if (state.credits < COST_STAGED_VIDEO) {
      setError("Insufficient credits for video generation.");
      return;
    }

    setIsProcessing(true);
    setProcessingMessage("Rendering cinematic video tour... (this may take 1-2 minutes)");
    setStep(AppStep.VIDEO_GEN);

    try {
      const videoUrl = await geminiService.generateStagedVideo(
        state.stagedImage,
        state.selectedStyle.promptSuffix
      );
      setState(prev => ({ 
        ...prev, 
        stagedVideoUrl: videoUrl,
        credits: prev.credits - COST_STAGED_VIDEO 
      }));
      setStep(AppStep.PREVIEW);
      setIsProcessing(false);
    } catch (err: any) {
      if (err.message === "KEY_RESET") {
        setError("API Key session expired or billing not configured. Please select a key from a paid project.");
        await window.aistudio.openSelectKey();
      } else {
        setError("Video generation failed. Please try again.");
      }
      setStep(AppStep.STAGING);
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      originalImage: null,
      stagedImage: null,
      stagedVideoUrl: null,
      selectedStyle: null,
    }));
    setStep(AppStep.LANDING);
    setError(null);
  };

  const closeOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('stagedai_onboarding_seen', 'true');
  };

  const ONBOARDING_STEPS = [
    { title: "Welcome to StagedAI", content: "Let's show you how to transform an empty room into a beautifully staged masterpiece in seconds.", button: "Next" },
    { title: "Step 1: Upload Your Room", content: "Start by uploading a high-quality photo of an empty space. Our AI respects the original architecture.", button: "Got it" },
    { title: "Step 2: Choose a Style", content: "Select from our curated design styles—from Modern Minimalist to Boho Chic—to match your listing's vibe.", button: "Almost there" },
    { title: "Step 3: Generate & Tour", content: "Apply staging to see the result, then generate a cinematic 4K video tour to blow your clients away.", button: "Start Staging" }
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <Navigation credits={state.credits} onReset={handleReset} />

      {/* Onboarding Overlay */}
      {showOnboarding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-lg w-full p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
              <div 
                className="h-full bg-indigo-600 transition-all duration-500" 
                style={{ width: `${((onboardingStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
              />
            </div>
            
            <button 
              onClick={closeOnboarding}
              className="absolute top-6 right-6 text-gray-400 hover:text-black"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>

            <div className="mb-8">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                {onboardingStep === 0 && <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>}
                {onboardingStep === 1 && <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>}
                {onboardingStep === 2 && <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>}
                {onboardingStep === 3 && <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>}
              </div>
              <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">{ONBOARDING_STEPS[onboardingStep].title}</h2>
              <p className="text-gray-600 text-lg leading-relaxed">{ONBOARDING_STEPS[onboardingStep].content}</p>
            </div>

            <button 
              onClick={() => onboardingStep < ONBOARDING_STEPS.length - 1 ? setOnboardingStep(prev => prev + 1) : closeOnboarding()}
              className="w-full py-4 bg-black text-white rounded-xl font-bold text-lg hover:bg-gray-800 transition-all shadow-lg"
            >
              {ONBOARDING_STEPS[onboardingStep].button}
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center">
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {step === AppStep.LANDING && (
          <div className="flex flex-col items-center">
            <div className="flex flex-col items-center justify-center text-center py-20 w-full">
              <div className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wide text-indigo-600 uppercase bg-indigo-50 rounded-full">
                Professional Real Estate Tools
              </div>
              <h1 className="text-6xl md:text-7xl font-display font-bold text-gray-900 mb-6 leading-tight max-w-4xl">
                Virtual Staging <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">Reimagined</span>
              </h1>
              <p className="text-xl text-gray-600 mb-12 max-w-2xl leading-relaxed">
                Transform empty listings into high-converting visual experiences. 
                Our AI creates realistic furniture staging and cinematic video tours in minutes.
              </p>
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setStep(AppStep.UPLOAD)}
                  className="px-10 py-5 bg-black text-white rounded-full font-bold text-lg hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
                >
                  Start New Project
                </button>
                <button 
                  onClick={() => { setShowOnboarding(true); setOnboardingStep(0); }}
                  className="px-10 py-5 bg-white border border-gray-200 text-gray-700 rounded-full font-bold text-lg hover:bg-gray-50 transition-all shadow-sm"
                >
                  How it Works
                </button>
              </div>
            </div>

            {/* Enhanced Showcase Image Carousel - 3 Column Layout */}
            <div className="w-full mb-32 relative group">
              <div className="flex items-center justify-between mb-8 px-2">
                <div>
                  <h2 className="text-3xl font-display font-bold mb-1">Staging Gallery</h2>
                  <p className="text-gray-400 text-sm">Select a style to start with an instant design template.</p>
                </div>
                <div className="flex space-x-3">
                   <button 
                    onClick={() => setActiveCarouselIndex((prev) => (prev === 0 ? MAX_INDEX : prev - 1))}
                    className="p-3 rounded-full border border-gray-200 hover:bg-black hover:text-white transition-all shadow-sm bg-white focus:outline-none"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
                   </button>
                   <button 
                    onClick={() => setActiveCarouselIndex((prev) => (prev >= MAX_INDEX ? 0 : prev + 1))}
                    className="p-3 rounded-full border border-gray-200 hover:bg-black hover:text-white transition-all shadow-sm bg-white focus:outline-none"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                   </button>
                </div>
              </div>

              <div className="overflow-hidden w-full rounded-3xl">
                <div 
                  className="flex transition-transform duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)]"
                  style={{ transform: `translateX(-${activeCarouselIndex * (100 / ITEMS_PER_VIEW)}%)` }}
                >
                  {SHOWCASE_IMAGES.map((img, i) => (
                    <div 
                      key={i} 
                      className="px-4 flex-shrink-0 w-full md:w-1/3"
                    >
                      <div className="group/card relative aspect-[3/4] bg-gray-100 rounded-[2.5rem] overflow-hidden shadow-lg border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2">
                        <img src={img.url} alt={img.label} className="w-full h-full object-cover transition-transform duration-1000 group-hover/card:scale-110" />
                        
                        {/* Elegant Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                        
                        <div className="absolute inset-x-0 bottom-0 p-8 flex flex-col items-start translate-y-4 group-hover/card:translate-y-0 transition-transform duration-500">
                          <span className="text-indigo-400 font-bold text-[10px] tracking-[0.2em] uppercase mb-1">Inspiration</span>
                          <h3 className="text-2xl font-display font-bold text-white mb-5">{img.label}</h3>
                          
                          <button 
                            onClick={() => handleUseStyleFromCarousel(img.styleId)}
                            className="w-full py-4 bg-white text-black rounded-2xl font-bold text-sm hover:bg-indigo-600 hover:text-white transition-all shadow-xl flex items-center justify-center group/btn"
                          >
                            Use This Style
                            <svg className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Refined Dots Indicator */}
              <div className="flex justify-center mt-10 space-x-3">
                {Array.from({ length: MAX_INDEX + 1 }).map((_, i) => (
                  <button 
                    key={i} 
                    onClick={() => setActiveCarouselIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${i === activeCarouselIndex ? 'w-10 bg-black' : 'w-2 bg-gray-200 hover:bg-gray-300'}`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
              {[
                { title: 'AI-Powered Furniture', desc: 'Physically accurate object placement and lighting.' },
                { title: 'Cinematic Tours', desc: 'Automatically generated 10s video walkthroughs.' },
                { title: 'Brand Ready', desc: 'Download in 4K with custom watermarking.' }
              ].map((item, idx) => (
                <div key={idx} className="p-10 bg-white rounded-[2rem] border border-gray-100 shadow-sm text-left hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
                     <div className="w-6 h-6 bg-black rounded-lg"></div>
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === AppStep.UPLOAD && (
          <div className="max-w-3xl mx-auto py-12">
            <div className="mb-12 text-center">
              <h2 className="text-4xl font-display font-bold mb-4">Upload Property Photo</h2>
              <p className="text-gray-500 text-lg">
                {state.selectedStyle 
                  ? `You've selected ${state.selectedStyle.name}. Now, let's see your empty space.`
                  : "For best results, use a high-resolution, well-lit photo of an empty room."}
              </p>
            </div>
            <div className="relative group bg-white border-2 border-dashed border-gray-200 rounded-[2.5rem] p-20 transition-all hover:border-black flex flex-col items-center justify-center cursor-pointer overflow-hidden shadow-sm hover:shadow-xl">
              <input 
                type="file" 
                className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                onChange={handleFileUpload}
                accept="image/*"
              />
              <div className="w-24 h-24 bg-indigo-50 rounded-[2rem] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-2">Click or drag to upload</p>
              <p className="text-gray-400">High-resolution PNG, JPG, or WEBP</p>
            </div>
            {state.selectedStyle && (
              <div className="mt-12 p-6 bg-indigo-50 rounded-3xl border border-indigo-100 flex items-center justify-between animate-in slide-in-from-bottom-2">
                <div className="flex items-center">
                  <img src={state.selectedStyle.thumbnail} className="w-16 h-16 rounded-2xl object-cover mr-6 shadow-sm" />
                  <div>
                    <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest mb-1">Active Design Preset</p>
                    <p className="text-xl font-bold text-gray-900">{state.selectedStyle.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setState(prev => ({ ...prev, selectedStyle: null }))}
                  className="px-6 py-3 bg-white text-sm text-gray-600 hover:text-red-500 font-bold rounded-xl transition-colors shadow-sm"
                >
                  Change Style
                </button>
              </div>
            )}
          </div>
        )}

        {step === AppStep.STAGING && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 py-8">
            <div className="lg:col-span-7">
              <div className="sticky top-32">
                <div className="mb-8">
                  <h2 className="text-4xl font-display font-bold mb-2">Visualize Space</h2>
                  <p className="text-gray-400 font-medium">{state.stagedImage ? "Digital Renovation Complete" : "Original Architecture"}</p>
                </div>
                
                <div ref={resultRef} className="relative aspect-[16/10] bg-gray-100 rounded-[2.5rem] overflow-hidden shadow-2xl border border-gray-100 transition-all duration-700">
                  {state.stagedImage ? (
                    <img src={state.stagedImage} alt="Staged" className="w-full h-full object-cover animate-in fade-in zoom-in-95 duration-1000" />
                  ) : (
                    <img src={state.originalImage!} alt="Original" className="w-full h-full object-cover" />
                  )}
                  {isProcessing && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center text-white p-12 text-center">
                      <div className="relative w-24 h-24 mb-10">
                         <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                         <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <h3 className="text-2xl font-bold mb-3">Crafting Interior...</h3>
                      <p className="text-gray-300 max-w-xs">{processingMessage}</p>
                    </div>
                  )}
                </div>

                {state.stagedImage && !isProcessing && (
                  <div className="mt-12 flex flex-col items-center animate-in slide-in-from-bottom-8 duration-1000">
                    <button 
                      onClick={handleGenerateVideo}
                      disabled={isProcessing}
                      className="group relative flex items-center justify-center space-x-4 px-12 py-6 bg-indigo-600 text-white rounded-full font-bold text-xl hover:bg-indigo-700 transition-all shadow-2xl hover:shadow-[0_20px_50px_rgba(79,70,229,0.3)] hover:-translate-y-1"
                    >
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Create Cinematic Tour (-{COST_STAGED_VIDEO})</span>
                    </button>
                    <p className="mt-6 text-sm text-gray-400 font-medium">Generate a professional 1080p motion walkthrough</p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-10">
              <section>
                <h3 className="text-2xl font-bold mb-6 flex items-center">
                  <span className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center text-sm font-bold mr-4 shadow-lg">1</span>
                  Design Direction
                </h3>
                <div className="grid grid-cols-2 gap-5">
                  {STAGING_STYLES.map((style) => (
                    <StyleCard 
                      key={style.id} 
                      style={style} 
                      isSelected={state.selectedStyle?.id === style.id}
                      onSelect={(s) => setState(prev => ({ ...prev, selectedStyle: s }))}
                    />
                  ))}
                </div>
              </section>

              <section className="p-8 bg-white rounded-[2rem] border border-gray-100 shadow-xl">
                <h3 className="text-2xl font-bold mb-4 flex items-center">
                  <span className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center text-sm font-bold mr-4 shadow-lg">2</span>
                  Generate Interior
                </h3>
                <p className="text-gray-500 mb-8 leading-relaxed">
                  Our advanced vision model will intelligently analyze your room's dimensions and lighting to place high-quality furniture.
                </p>
                <button 
                  onClick={handleGenerateStaging}
                  disabled={!state.selectedStyle || isProcessing}
                  className="w-full py-5 bg-black text-white rounded-[1.25rem] font-bold text-xl hover:bg-gray-800 transition-all disabled:opacity-30 shadow-xl active:scale-95"
                >
                  Apply Staging (-{COST_STAGED_IMAGE})
                </button>
              </section>
            </div>
          </div>
        )}

        {(step === AppStep.VIDEO_GEN || step === AppStep.PREVIEW) && (
          <div className="max-w-5xl mx-auto py-8">
            <div className="mb-12 text-center">
              <h2 className="text-5xl font-display font-bold mb-4">Tour Presentation</h2>
              <p className="text-gray-400 text-lg font-medium">Professional cinematic motion staging for your listing.</p>
            </div>

            <div className="relative aspect-video bg-black rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.2)] mb-16 group">
              {step === AppStep.VIDEO_GEN ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-gray-900 overflow-hidden">
                   <div className="relative w-32 h-32 mb-12">
                      <div className="absolute inset-0 border-8 border-white/10 rounded-full"></div>
                      <div className="absolute inset-0 border-8 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                   </div>
                   <h3 className="text-3xl font-bold mb-4">Rendering cinematic motion...</h3>
                   <p className="text-gray-400 max-w-sm text-center leading-relaxed">{processingMessage}</p>
                   {/* Abstract background elements */}
                   <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full"></div>
                   <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full"></div>
                </div>
              ) : (
                <video 
                  src={state.stagedVideoUrl!} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {step === AppStep.PREVIEW && (
              <div className="flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-8 animate-in slide-in-from-bottom-6 duration-700">
                <a 
                  href={state.stagedVideoUrl!} 
                  download="VirtualStagedTour.mp4"
                  className="px-14 py-6 bg-black text-white rounded-full font-bold text-xl hover:bg-gray-800 transition-all shadow-2xl flex items-center group/dl"
                >
                  <svg className="w-6 h-6 mr-3 group-hover/dl:translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download HD Presentation
                </a>
                <button 
                  onClick={handleReset}
                  className="px-14 py-6 bg-white border border-gray-100 text-gray-900 rounded-full font-bold text-xl hover:bg-gray-50 transition-all shadow-sm"
                >
                  Start New Project
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-40 pt-16 border-t border-gray-100 max-w-7xl mx-auto pb-12">
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400 space-y-6 md:space-y-0">
          <div className="flex flex-col items-center md:items-start">
             <div className="flex items-center space-x-2 mb-2">
                <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
                   <span className="text-white text-[10px] font-bold">S</span>
                </div>
                <span className="text-gray-900 font-bold tracking-tight">StagedAI</span>
             </div>
             <p>© 2025 StagedAI - Professional Real Estate Visualization.</p>
          </div>
          <div className="flex space-x-10 font-medium">
            <a href="#" className="hover:text-black transition-colors">Privacy</a>
            <a href="#" className="hover:text-black transition-colors">Terms</a>
            <a href="#" className="hover:text-black transition-colors">Support</a>
            <a href="#" className="hover:text-black transition-colors">Enterprise</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
