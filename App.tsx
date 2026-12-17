import React, { useMemo, useRef, useState } from 'react';
import { AppStep, StagingStyle, StagingState } from './types';
import { STAGING_STYLES, INITIAL_CREDITS, COST_STAGED_IMAGE, COST_STAGED_VIDEO } from './constants';
import { geminiService } from './services/geminiService';
import { Navigation } from './components/Navigation';
import { StyleCard } from './components/StyleCard';

type Plan = { id: string; name: string; price: number; detail: string; features: string[]; featured?: boolean };
const PLANS: Plan[] = [
  { id: 'starter', name: 'Starter', price: 0, detail: 'Explore virtual staging', features: ['3 staged images / month', 'Standard resolution', 'Core design styles', 'Personal use'] },
  { id: 'professional', name: 'Professional', price: 29, detail: 'For independent agents', features: ['50 staged images / month', 'Cinematic video credits', 'HD downloads', 'No watermark', 'Commercial listing use'], featured: true },
  { id: 'agency', name: 'Agency', price: 79, detail: 'For busy property teams', features: ['200 staged images / month', 'Priority generation', 'Video tours included', 'Branding controls', 'Team-ready workspace'] },
  { id: 'enterprise', name: 'Enterprise', price: 199, detail: 'For high-volume operators', features: ['Custom usage allowance', 'Priority support', 'Advanced brand controls', 'Team workflows', 'Dedicated onboarding'] }
];

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [state, setState] = useState<StagingState>({
    originalImage: null, stagedImage: null, stagedVideoUrl: null, selectedStyle: null, credits: INITIAL_CREDITS
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingMessage, setProcessingMessage] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('professional');
  const [showPlans, setShowPlans] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const currentStep = useMemo(() => {
    if (step === AppStep.UPLOAD) return 1;
    if (step === AppStep.STAGING) return 2;
    if (step === AppStep.VIDEO_GEN || step === AppStep.PREVIEW) return 3;
    return 0;
  }, [step]);

  const acceptFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please upload a JPG, PNG or WEBP image.'); return; }
    if (file.size > 20 * 1024 * 1024) { setError('Please choose an image smaller than 20MB.'); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      setState(prev => ({ ...prev, originalImage: reader.result as string, stagedImage: null, stagedVideoUrl: null }));
      setError(null);
      setStep(AppStep.STAGING);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => acceptFile(e.target.files?.[0]);

  const handleGenerateStaging = async () => {
    if (!state.originalImage || !state.selectedStyle) { setError('Choose a design style before generating.'); return; }
    if (state.credits < COST_STAGED_IMAGE) { setError('You have reached your available image credits. Choose a plan to continue.'); setShowPlans(true); return; }
    setIsProcessing(true); setProcessingMessage('Reading the room, preserving the architecture and placing the furniture…'); setError(null);
    try {
      const result = await geminiService.generateStagedImage(state.originalImage, state.selectedStyle.promptSuffix);
      setState(prev => ({ ...prev, stagedImage: result, credits: prev.credits - COST_STAGED_IMAGE }));
    } catch {
      setError('We couldn’t create this staging. Your credits have not been deducted. Please try again.');
    } finally { setIsProcessing(false); }
  };

  const handleGenerateVideo = async () => {
    if (!state.stagedImage || !state.selectedStyle) return;
    if (state.credits < COST_STAGED_VIDEO) { setError('You need more credits to create a video tour. Choose a plan to continue.'); setShowPlans(true); return; }
    setIsProcessing(true); setProcessingMessage('Creating a cinematic property walkthrough. This can take a few minutes…'); setStep(AppStep.VIDEO_GEN); setError(null);
    try {
      const url = await geminiService.generateStagedVideo(state.stagedImage, state.selectedStyle.promptSuffix);
      setState(prev => ({ ...prev, stagedVideoUrl: url, credits: prev.credits - COST_STAGED_VIDEO }));
      setStep(AppStep.PREVIEW);
    } catch {
      setError('Video generation failed. Your credits have not been deducted. Please try again.');
      setStep(AppStep.STAGING);
    } finally { setIsProcessing(false); }
  };

  const resetProject = () => {
    setState(prev => ({ ...prev, originalImage: null, stagedImage: null, stagedVideoUrl: null, selectedStyle: null }));
    setError(null); setStep(AppStep.LANDING); setShowPlans(false);
  };

  const beginCheckout = async (planId: string) => {
    setSelectedPlan(planId);
    setError('Online checkout is being connected. Your selected plan is ' + PLANS.find(p => p.id === planId)?.name + '.');
  };

  const progress = ['Upload photo', 'Choose your look', 'Create & export'];

  return (
    <div className="min-h-screen bg-[#10100f] text-[#f5f0e6] selection:bg-[#d9b66f] selection:text-[#17140e]">
      <Navigation credits={state.credits} onReset={resetProject} />
      <main className="max-w-[1400px] mx-auto px-5 md:px-10 pt-28 pb-20">
        {error && <div className="mb-7 rounded-xl border border-[#8b6534] bg-[#2b2116] px-5 py-4 text-sm text-[#f2d7a3] flex justify-between gap-4"><span>{error}</span><button onClick={() => setError(null)} aria-label="Dismiss">×</button></div>}

        {step !== AppStep.LANDING && (
          <div className="max-w-4xl mx-auto mb-12">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[.2em] text-[#8e887d] mb-4">
              <span>New staging project</span><span>Step {currentStep} of 3</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {progress.map((label, i) => <div key={label} className="space-y-2"><div className={`h-[3px] rounded-full ${i < currentStep ? 'bg-[#d9b66f]' : 'bg-[#393630]'}`} /><span className={`text-[10px] uppercase tracking-wider ${i < currentStep ? 'text-[#e8c982]' : 'text-[#777168]'}`}>{label}</span></div>)}
            </div>
          </div>
        )}

        {step === AppStep.LANDING && (
          <>
            <section className="grid lg:grid-cols-[1.05fr_.95fr] gap-12 lg:gap-16 items-center min-h-[570px]">
              <div className="py-12">
                <div className="inline-flex items-center gap-3 border border-[#51442b] bg-[#211d15] rounded-full px-4 py-2 mb-8"><span className="w-2 h-2 rounded-full bg-[#d9b66f]" /><span className="text-[10px] uppercase tracking-[.24em] text-[#e6c47f]">Virtual property staging studio</span></div>
                <h1 className="font-display text-6xl md:text-8xl leading-[.92] tracking-[-.045em] mb-8">Empty rooms.<br/><span className="text-[#d9b66f] italic">Full potential.</span></h1>
                <p className="max-w-xl text-lg md:text-xl leading-relaxed text-[#aaa49a] mb-10">Turn vacant property photos into beautifully furnished spaces — then bring them to life with cinematic video tours.</p>
                <div className="flex flex-wrap gap-4">
                  <button onClick={() => setStep(AppStep.UPLOAD)} className="px-8 py-4 bg-[#d9b66f] text-[#17140e] font-bold rounded-full hover:bg-[#edcf91] transition">Stage a property <span className="ml-3">↗</span></button>
                  <button onClick={() => setShowPlans(true)} className="px-8 py-4 border border-[#514d44] rounded-full text-[#f1eadc] hover:border-[#d9b66f] transition">View plans</button>
                </div>
                <div className="grid grid-cols-3 gap-6 max-w-lg mt-14 pt-7 border-t border-[#34312b]">
                  <div><strong className="block text-2xl text-[#e6c47f]">01</strong><span className="text-xs text-[#8e887d]">Upload a room</span></div>
                  <div><strong className="block text-2xl text-[#e6c47f]">02</strong><span className="text-xs text-[#8e887d]">Choose a style</span></div>
                  <div><strong className="block text-2xl text-[#e6c47f]">03</strong><span className="text-xs text-[#8e887d]">Export & list</span></div>
                </div>
              </div>
              <div className="relative min-h-[440px] md:min-h-[590px] rounded-[2rem] overflow-hidden border border-[#4b4335] bg-[#25231f]">
                <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=90" className="absolute inset-0 w-full h-full object-cover" alt="Beautifully staged contemporary living room"/>
                <div className="absolute inset-0 bg-gradient-to-t from-[#11100e]/90 via-transparent to-[#11100e]/10"/>
                <div className="absolute top-6 left-6 border border-white/30 bg-black/30 backdrop-blur px-4 py-2 rounded-full text-[10px] uppercase tracking-[.2em]">Designed to sell</div>
                <div className="absolute bottom-8 left-8 right-8"><p className="text-[#e6c47f] text-xs uppercase tracking-[.24em] mb-3">The property, reimagined</p><p className="font-display text-4xl md:text-5xl leading-none">Make every<br/>square foot speak.</p></div>
                <div className="absolute bottom-8 right-8 hidden md:block border border-white/25 bg-black/35 backdrop-blur rounded-xl px-4 py-3"><span className="block text-[9px] tracking-[.2em] uppercase text-[#d9b66f]">From photo to presentation</span><span className="text-sm">One simple workflow</span></div>
              </div>
            </section>

            <section className="py-24 border-t border-[#34312b]">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-10"><div><p className="text-[#d9b66f] uppercase tracking-[.2em] text-[10px] mb-3">Find the feeling</p><h2 className="font-display text-4xl md:text-5xl">A look for every listing.</h2></div><button onClick={() => setStep(AppStep.UPLOAD)} className="text-sm text-[#e6c47f] border-b border-[#8c7140] pb-2">Start with your own room ↗</button></div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">{STAGING_STYLES.map(style => <button key={style.id} onClick={() => { setState(p => ({...p, selectedStyle: style})); setStep(AppStep.UPLOAD); }} className="group text-left"><div className="aspect-[4/5] rounded-2xl overflow-hidden mb-4 border border-[#484238]"><img src={style.thumbnail} alt={style.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700"/></div><h3 className="font-semibold">{style.name}</h3><p className="text-xs text-[#928b7f] mt-1">{style.description}</p></button>)}</div>
            </section>

            <section className="grid md:grid-cols-3 gap-5 py-10">
              {[['01','Photorealistic staging','Preserve the room. Reimagine the interior.'],['02','One connected workflow','Go from a still image to a cinematic tour.'],['03','Made for property marketing','Create visuals ready for listings and campaigns.']].map(([n,t,d]) => <div key={n} className="border border-[#39352e] rounded-2xl p-7 bg-[#171613]"><span className="text-[#d9b66f] text-xs tracking-[.2em]">{n}</span><h3 className="font-display text-2xl mt-8 mb-3">{t}</h3><p className="text-sm text-[#999287] leading-relaxed">{d}</p></div>)}
            </section>
          </>
        )}

        {step === AppStep.UPLOAD && (
          <section className="max-w-3xl mx-auto py-10">
            <button onClick={() => setStep(AppStep.LANDING)} className="text-xs text-[#a39b8e] mb-8 hover:text-white">← Back to studio</button>
            <p className="text-[#d9b66f] uppercase tracking-[.2em] text-[10px] mb-3">Step 01 / Upload</p>
            <h1 className="font-display text-5xl md:text-6xl mb-4">Start with the space.</h1>
            <p className="text-[#aaa49a] mb-9">Choose a clear photo of an empty or lightly furnished room. Keep the original architecture visible.</p>
            <div onDragOver={e => {e.preventDefault(); setDragActive(true);}} onDragLeave={() => setDragActive(false)} onDrop={e => {e.preventDefault(); setDragActive(false); acceptFile(e.dataTransfer.files?.[0]);}} onClick={() => fileRef.current?.click()} className={`cursor-pointer rounded-[2rem] border border-dashed p-12 md:p-16 text-center transition ${dragActive ? 'border-[#e6c47f] bg-[#292317]' : 'border-[#625844] bg-[#191815] hover:bg-[#211f1a]'}`}>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileUpload} className="hidden"/>
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#30291c] text-[#e6c47f] flex items-center justify-center text-3xl mb-6">↑</div>
              <h2 className="text-xl font-semibold mb-2">Drop your property photo here</h2><p className="text-sm text-[#928b7f] mb-5">or browse files · JPG, PNG, WEBP · max 20MB</p><span className="inline-block rounded-full border border-[#665638] px-5 py-2 text-xs text-[#e6c47f]">Choose image</span>
            </div>
            {state.selectedStyle && <div className="mt-6 flex items-center justify-between rounded-xl border border-[#51442b] bg-[#211d15] p-4"><div className="flex items-center gap-4"><img src={state.selectedStyle.thumbnail} className="w-14 h-14 object-cover rounded-lg" alt=""/><div><p className="text-[10px] uppercase tracking-widest text-[#d9b66f]">Selected look</p><p className="font-semibold">{state.selectedStyle.name}</p></div></div><button onClick={() => setState(p => ({...p, selectedStyle:null}))} className="text-xs text-[#aaa49a] underline">Change</button></div>}
          </section>
        )}

        {step === AppStep.STAGING && (
          <section className="grid lg:grid-cols-[1.15fr_.85fr] gap-10">
            <div><p className="text-[#d9b66f] uppercase tracking-[.2em] text-[10px] mb-3">Step 02 / Design</p><h1 className="font-display text-5xl mb-3">Set the scene.</h1><p className="text-[#aaa49a] mb-8">Choose the design direction, then generate your staged image.</p>
              <div className="relative rounded-2xl overflow-hidden border border-[#494238] bg-[#1c1a16] aspect-[4/3]">
                <img src={showOriginal || !state.stagedImage ? state.originalImage || '' : state.stagedImage} alt={showOriginal ? 'Original room' : 'Staged room'} className="w-full h-full object-contain"/>
                {isProcessing && <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-center p-8"><div className="w-12 h-12 border-2 border-[#d9b66f] border-t-transparent rounded-full animate-spin mb-5"/><h3 className="font-display text-2xl mb-2">Working on your room</h3><p className="text-sm text-[#b9b0a1]">{processingMessage}</p></div>}
                {state.stagedImage && <button onMouseDown={() => setShowOriginal(true)} onMouseUp={() => setShowOriginal(false)} onMouseLeave={() => setShowOriginal(false)} onTouchStart={() => setShowOriginal(true)} onTouchEnd={() => setShowOriginal(false)} className="absolute bottom-4 left-4 rounded-full bg-black/70 border border-white/20 px-4 py-2 text-xs">Hold to compare original</button>}
              </div>
              {state.stagedImage && !isProcessing && <div className="mt-5 flex flex-wrap gap-3"><button onClick={handleGenerateVideo} className="rounded-full bg-[#d9b66f] text-[#17140e] px-7 py-4 font-bold">Create cinematic video <span className="ml-2">↗</span></button><button onClick={() => setState(p => ({...p, stagedImage:null}))} className="rounded-full border border-[#514d44] px-6 py-4 text-sm">Try another look</button></div>}
            </div>
            <div><p className="text-[10px] uppercase tracking-[.2em] text-[#d9b66f] mb-4">Choose your design</p><div className="grid grid-cols-2 gap-3">{STAGING_STYLES.map(style => <StyleCard key={style.id} style={style} isSelected={state.selectedStyle?.id === style.id} onSelect={(s: StagingStyle) => setState(p => ({...p, selectedStyle:s}))}/>)}</div><div className="mt-6 rounded-2xl border border-[#4a4030] bg-[#1d1a14] p-6"><h3 className="font-display text-2xl mb-2">Ready to transform?</h3><p className="text-sm text-[#a9a193] mb-5">Your room structure is retained while the furniture and styling are reimagined.</p><button disabled={!state.selectedStyle || isProcessing} onClick={handleGenerateStaging} className="w-full rounded-full bg-[#d9b66f] text-[#17140e] py-4 font-bold disabled:opacity-40">Generate staging · {COST_STAGED_IMAGE} credits</button></div></div>
          </section>
        )}

        {(step === AppStep.VIDEO_GEN || step === AppStep.PREVIEW) && <section className="max-w-5xl mx-auto py-8"><div className="text-center mb-10"><p className="text-[#d9b66f] uppercase tracking-[.2em] text-[10px] mb-3">Step 03 / Presentation</p><h1 className="font-display text-5xl md:text-6xl mb-3">{step === AppStep.VIDEO_GEN ? 'Bringing the room to life.' : 'Ready for its close-up.'}</h1><p className="text-[#aaa49a]">Your property presentation, ready to share.</p></div><div className="aspect-video rounded-3xl overflow-hidden border border-[#494238] bg-black">{step === AppStep.VIDEO_GEN ? <div className="h-full flex flex-col items-center justify-center text-center p-8"><div className="w-14 h-14 border-2 border-[#d9b66f] border-t-transparent rounded-full animate-spin mb-6"/><h2 className="font-display text-3xl mb-2">Rendering your tour</h2><p className="text-sm text-[#aaa49a]">{processingMessage}</p></div> : <video src={state.stagedVideoUrl || undefined} controls autoPlay className="w-full h-full object-contain"/>}</div>{step === AppStep.PREVIEW && <div className="flex flex-wrap justify-center gap-4 mt-8"><a href={state.stagedVideoUrl || '#'} download="property-tour.mp4" className="rounded-full bg-[#d9b66f] text-[#17140e] px-8 py-4 font-bold">Download video ↗</a><button onClick={resetProject} className="rounded-full border border-[#514d44] px-8 py-4">Create another project</button></div>}</section>}
      </main>

      <footer className="border-t border-[#34312b] py-10 px-6"><div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between gap-4 text-xs text-[#777168]"><span>© 2026 VP-Stager · Virtual property, reimagined.</span><div className="flex gap-6"><button onClick={() => setShowPlans(true)} className="hover:text-[#e6c47f]">Plans & pricing</button><a href="mailto:support@vp-stager.com" className="hover:text-[#e6c47f]">Support</a><span>Terms · Privacy</span></div></div></footer>

      {showPlans && <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm p-4 md:p-8 overflow-y-auto"><div className="max-w-6xl mx-auto py-8"><div className="flex justify-between items-start mb-8"><div><p className="text-[#d9b66f] uppercase tracking-[.2em] text-[10px] mb-3">Plans built around your pipeline</p><h2 className="font-display text-4xl md:text-5xl">Choose how you stage.</h2><p className="text-[#aaa49a] mt-3">Straightforward monthly plans. Upgrade as your property portfolio grows.</p></div><button onClick={() => setShowPlans(false)} className="text-3xl text-[#aaa49a]">×</button></div><div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">{PLANS.map(plan => <div key={plan.id} className={`rounded-2xl p-6 border flex flex-col ${plan.featured ? 'border-[#d9b66f] bg-[#292317]' : 'border-[#454037] bg-[#191815]'}`}>{plan.featured && <span className="text-[9px] uppercase tracking-[.2em] text-[#e6c47f] mb-3">Most popular</span>}<h3 className="font-display text-2xl">{plan.name}</h3><p className="text-xs text-[#a59d90] mt-1">{plan.detail}</p><div className="my-6"><strong className="text-4xl">£{plan.price}</strong><span className="text-xs text-[#928b7f]"> / month</span></div><ul className="space-y-3 text-sm text-[#c5beb2] mb-8 flex-1">{plan.features.map(f => <li key={f} className="flex gap-2"><span className="text-[#d9b66f]">✓</span>{f}</li>)}</ul><button onClick={() => beginCheckout(plan.id)} className={`w-full rounded-full py-3 font-semibold text-sm ${plan.featured ? 'bg-[#d9b66f] text-[#17140e]' : 'border border-[#625844] hover:border-[#d9b66f]'}`}>{plan.price === 0 ? 'Start free' : 'Choose ' + plan.name}</button></div>)}</div><p className="text-[11px] text-[#777168] mt-6">Subscriptions are billed monthly. Usage allowances and checkout activation will be confirmed before launch.</p></div></div>}
    </div>
  );
};

export default App;
