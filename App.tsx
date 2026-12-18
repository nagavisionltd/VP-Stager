import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppStep, StagingStyle, StagingState } from './types';
import { STAGING_STYLES, INITIAL_CREDITS, COST_STAGED_IMAGE, COST_STAGED_VIDEO } from './constants';
import { geminiService } from './services/geminiService';
import { Navigation } from './components/Navigation';
import { StyleCard } from './components/StyleCard';

type Plan = { name: string; price: string; cadence: string; description: string; features: string[]; featured?: boolean; tag?: string };
const PLANS: Plan[] = [
  { name: 'Starter', price: 'Free', cadence: 'forever', description: 'Explore the possibilities.', features: ['3 staged images to try', 'Essential design styles', 'Standard resolution', 'Personal projects'] },
  { name: 'Professional', price: '$29', cadence: '/ month', description: 'For agents who want every listing to shine.', features: ['50 staging credits / month', 'HD image exports', 'Cinematic video tours', 'No VP-Stager watermark', 'Commercial usage'], featured: true, tag: 'MOST POPULAR' },
  { name: 'Agency', price: '$79', cadence: '/ month', description: 'A faster visual engine for busy teams.', features: ['200 staging credits / month', 'Priority generation queue', 'Brand colours & watermark', 'Team-ready project library', 'Client-ready share links'] },
  { name: 'Enterprise', price: '$199', cadence: '/ month', description: 'More control for high-volume businesses.', features: ['Custom monthly credit allowance', 'Advanced brand controls', 'Priority support', 'Multi-user workspace', 'Dedicated onboarding'] }
];

const SHOWCASE = [
  { title: 'The warm minimal', type: 'LIVING ROOM', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85', style: 'modern' },
  { title: 'Soft Scandinavian', type: 'BEDROOM', image: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1100&q=85', style: 'scandinavian' },
  { title: 'Urban character', type: 'OPEN PLAN', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85', style: 'industrial' },
  { title: 'Collected & considered', type: 'DINING', image: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1100&q=85', style: 'bohemian' }
];


const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80';
type SafeImageProps = React.ImgHTMLAttributes<HTMLImageElement>;
const SafeImage: React.FC<SafeImageProps> = ({ onError, loading = 'lazy', ...props }) => {
  const [failed, setFailed] = useState(false);
  return <img {...props} loading={loading} onError={(event) => {
    onError?.(event);
    if (!failed && event.currentTarget.src !== FALLBACK_IMAGE) {
      setFailed(true);
      event.currentTarget.src = FALLBACK_IMAGE;
    } else if (failed) event.currentTarget.style.visibility = 'hidden';
  }} />;
};

const readSavedStyle = (): StagingStyle | null => {
  try {
    const savedId = window.localStorage.getItem('vp-stager:selected-style');
    return savedId ? STAGING_STYLES.find(style => style.id === savedId) ?? null : null;
  } catch { return null; }
};

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [state, setState] = useState<StagingState>({ originalImage: null, stagedImage: null, stagedVideoUrl: null, selectedStyle: readSavedStyle(), credits: INITIAL_CREDITS });
  const [isChangingStyle, setIsChangingStyle] = useState(false);
  const [comparisonPosition, setComparisonPosition] = useState(50);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingMessage, setProcessingMessage] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('Professional');
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const uploadRef = useRef<HTMLInputElement>(null);
  const pricingRef = useRef<HTMLElement>(null);
  const workspaceRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      if (state.selectedStyle) window.localStorage.setItem('vp-stager:selected-style', state.selectedStyle.id);
      else window.localStorage.removeItem('vp-stager:selected-style');
    } catch { /* Storage may be unavailable in private browsing. */ }
  }, [state.selectedStyle]);

  useEffect(() => {
    if (!isPreviewOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsPreviewOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isPreviewOpen]);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [step]);

  const activeStep = useMemo(() => {
    if (step === AppStep.UPLOAD) return 1;
    if (step === AppStep.STAGING) return 2;
    if (step === AppStep.VIDEO_GEN || step === AppStep.PREVIEW) return 3;
    return 0;
  }, [step]);

  const startProject = () => {
    setError(null);
    setStep(AppStep.UPLOAD);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose a JPG, PNG or WEBP image.'); return; }
    if (file.size > 20 * 1024 * 1024) { setError('Your image is over 20MB. Choose a smaller file for a smoother upload.'); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      setState(prev => ({ ...prev, originalImage: reader.result as string, stagedImage: null, stagedVideoUrl: null }));
      setComparisonPosition(50); setIsPreviewOpen(false);
      setStep(AppStep.STAGING);
      setError(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    reader.readAsDataURL(file);
  };

  const chooseStyle = (style: StagingStyle) => { setState(prev => ({ ...prev, selectedStyle: style })); setIsChangingStyle(false); };

  const handleGenerateStaging = async () => {
    if (!state.originalImage || !state.selectedStyle) { setError('Choose a design direction to continue.'); return; }
    if (state.credits < COST_STAGED_IMAGE) { setError('You need more credits to stage this room. Choose a plan to continue.'); return; }
    setIsProcessing(true); setProcessingMessage('Reading the room, preserving its architecture and placing the details…'); setError(null);
    try {
      const result = await geminiService.generateStagedImage(state.originalImage, state.selectedStyle.promptSuffix);
      setState(prev => ({ ...prev, stagedImage: result, credits: prev.credits - COST_STAGED_IMAGE }));
      setComparisonPosition(50);
    } catch (err) {
      setError('We couldn’t create that staging just yet. Check your connection and try again.');
    } finally { setIsProcessing(false); }
  };

  const handleGenerateVideo = async () => {
    if (!state.stagedImage || !state.selectedStyle) return;
    try {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) await window.aistudio.openSelectKey();
    } catch { /* The connected runtime can supply the key without the AI Studio picker. */ }
    if (state.credits < COST_STAGED_VIDEO) { setError('You need more credits for a cinematic tour. Choose a plan to continue.'); return; }
    setIsProcessing(true); setStep(AppStep.VIDEO_GEN); setProcessingMessage('Building a cinematic walkthrough. This can take a little while…');
    try {
      const videoUrl = await geminiService.generateStagedVideo(state.stagedImage, state.selectedStyle.promptSuffix);
      setState(prev => ({ ...prev, stagedVideoUrl: videoUrl, credits: prev.credits - COST_STAGED_VIDEO }));
      setStep(AppStep.PREVIEW);
    } catch (err: any) {
      setError(err?.message === 'KEY_RESET' ? 'The video service needs its API key refreshed.' : 'The video render didn’t finish. Your staged image is safe — try again.');
      setStep(AppStep.STAGING);
    } finally { setIsProcessing(false); }
  };

  const resetProject = () => {
    setState(prev => ({ ...prev, originalImage: null, stagedImage: null, stagedVideoUrl: null, selectedStyle: null })); setIsChangingStyle(false);
    setStep(AppStep.LANDING); setError(null); setIsPreviewOpen(false); setComparisonPosition(50); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectPlan = (name: string) => { setSelectedPlan(name); setShowPlanDialog(true); };
  const scrollToPricing = () => pricingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const renderHeader = () => (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-[#10110f]/85 backdrop-blur-2xl">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-[76px] flex items-center justify-between">
        <button onClick={resetProject} className="flex items-center gap-3 group" aria-label="VP-Stager home">
          <span className="w-10 h-10 rounded-xl bg-[#d5fa62] text-[#171914] flex items-center justify-center font-black text-lg tracking-tighter shadow-[0_0_30px_rgba(213,250,98,.16)]">VP</span>
          <span className="text-white font-semibold tracking-[-.04em] text-xl">STAGER<span className="text-[#d5fa62]">.</span></span>
        </button>
        <nav className="hidden lg:flex items-center gap-9 text-[13px] font-medium text-white/60">
          <a href="#how-it-works" className="hover:text-white transition">How it works</a>
          <a href="#showcase" className="hover:text-white transition">Showcase</a>
          <button onClick={scrollToPricing} className="hover:text-white transition">Pricing</button>
          <a href="#faq" className="hover:text-white transition">FAQ</a>
        </nav>
        <div className="hidden md:flex items-center gap-5">
          {step !== AppStep.LANDING && <span className="text-xs text-white/45">{state.credits.toLocaleString()} demo credits</span>}
          <button onClick={startProject} className="bg-[#d5fa62] hover:bg-[#e2ff8c] text-[#171914] px-5 py-3 rounded-full text-[13px] font-bold transition-all hover:-translate-y-0.5">Start staging <span className="ml-2">↗</span></button>
        </div>
        <button className="lg:hidden text-white text-2xl w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-white/10" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu" aria-expanded={mobileMenu}>{mobileMenu ? "×" : "☰"}</button>
      </div>
      {mobileMenu && <div className="lg:hidden bg-[#171914] px-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] flex flex-col gap-2 text-white/75 text-sm shadow-2xl"><a onClick={() => setMobileMenu(false)} href="#how-it-works">How it works</a><a onClick={() => setMobileMenu(false)} href="#showcase">Showcase</a><button onClick={() => { setMobileMenu(false); scrollToPricing(); }}>Pricing</button><button onClick={startProject} className="bg-[#d5fa62] text-black rounded-full p-3 font-bold">Start staging</button></div>}
    </header>
  );

  const renderLanding = () => (
    <>
      <section data-reveal className="relative min-h-0 lg:min-h-[830px] overflow-hidden bg-[#10110f]">
        <div className="absolute inset-0"><SafeImage src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=90" className="w-full h-full object-cover opacity-40" /><div className="absolute inset-0 bg-gradient-to-r from-[#10110f] via-[#10110f]/90 to-[#10110f]/20" /><div className="absolute inset-0 bg-gradient-to-t from-[#10110f] via-transparent to-[#10110f]/20" /></div>
        <div className="relative max-w-[1440px] mx-auto px-5 md:px-10 pt-28 md:pt-40 pb-14 md:pb-24 grid lg:grid-cols-[1.05fr_.95fr] gap-9 md:gap-14 items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-[#d5fa62]/25 bg-[#d5fa62]/10 rounded-full px-4 py-2 text-[#d5fa62] text-[10px] tracking-[.22em] font-bold uppercase mb-8"><span className="w-1.5 h-1.5 bg-[#d5fa62] rounded-full animate-pulse" /> Virtual staging, reimagined</div>
            <h1 className="text-[clamp(3.15rem,7.2vw,6.9rem)] leading-[.91] tracking-[-.075em] font-semibold text-white mb-8">Empty rooms.<br /><span className="text-[#d5fa62] italic font-normal">Full potential.</span></h1>
            <p className="text-white/65 text-base md:text-xl leading-relaxed max-w-xl mb-7 md:mb-10">Turn empty property photos into beautifully staged spaces and cinematic listing tours. A better first impression, in a fraction of the time.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={startProject} className="bg-[#d5fa62] text-[#171914] px-8 py-5 rounded-full font-bold text-sm hover:bg-[#e3ff91] transition-all hover:-translate-y-1 shadow-[0_12px_45px_rgba(213,250,98,.16)]">Stage your first room <span className="ml-4">↗</span></button>
              <button onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })} className="border border-white/20 text-white px-8 py-5 rounded-full font-semibold text-sm hover:bg-white/10 transition">Explore the work <span className="ml-3">↓</span></button>
            </div>
            <div className="mt-8 md:mt-14 flex flex-wrap gap-x-5 md:gap-x-8 gap-y-3 text-[11px] uppercase tracking-[.16em] text-white/45"><span>01 / Upload</span><span>02 / Design</span><span>03 / Reveal</span></div>
          </div>
          <div className="relative max-w-[620px] w-full justify-self-center lg:justify-self-end mt-2 md:mt-0">
            <div className="absolute -inset-8 bg-[#d5fa62]/10 blur-[90px] rounded-full" />
            <div className="relative rounded-[1.4rem] md:rounded-[2rem] overflow-hidden border border-white/15 shadow-2xl md:rotate-[2deg]">
              <SafeImage src="https://images.unsplash.com/photo-1600607687939-ce8a6c2518c?auto=format&fit=crop&w=1200&q=90" className="w-full aspect-[16/10] md:aspect-[4/5] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-7 left-7 right-7 flex justify-between items-end"><div><p className="text-[#d5fa62] text-[10px] tracking-[.2em] font-bold mb-2">THE REVEAL</p><p className="text-white text-2xl font-semibold tracking-tight">A space to fall for.</p></div><span className="w-12 h-12 rounded-full bg-[#d5fa62] text-black flex items-center justify-center text-xl">↗</span></div>
            </div>
            <div className="absolute left-3 md:-left-8 -bottom-4 md:bottom-16 bg-[#f2f0e9] text-[#171914] p-3 md:p-5 rounded-2xl shadow-xl max-w-[170px] md:max-w-[190px] -rotate-[2deg] md:-rotate-[4deg]"><p className="text-[9px] tracking-[.2em] font-bold text-black/45 mb-2">MADE FOR THE MARKET</p><p className="text-lg font-semibold leading-tight">Make them see the possibility.</p></div>
          </div>
        </div>
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </section>

      <section className="bg-[#d5fa62] text-[#171914] py-6 overflow-hidden"><div className="flex items-center justify-around gap-10 whitespace-nowrap text-[11px] tracking-[.2em] font-black uppercase"><span>Virtual staging</span><span>✳</span><span>Interior intelligence</span><span>✳</span><span>Cinematic property tours</span><span>✳</span><span>Built for agents</span><span>✳</span><span>Virtual staging</span></div></section>

      <section id="how-it-works" className="scroll-mt-20 bg-[#f2f0e9] text-[#171914] py-16 md:py-36">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16"><div><p className="text-xs tracking-[.2em] uppercase font-bold text-[#68705a] mb-5">A simple three-step flow</p><h2 className="text-5xl md:text-7xl leading-[.95] tracking-[-.07em] font-semibold max-w-3xl">From empty to <span className="italic font-normal">exceptional.</span></h2></div><p className="text-[#171914]/60 max-w-sm leading-relaxed">No complicated software. No design skills required. Just a room, a direction and a little imagination.</p></div>
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-1 px-1">
            {[{n:'01',title:'Bring the room',desc:'Upload a clear photo of an empty or lightly furnished space. We keep the bones of the room intact.',img:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85'},{n:'02',title:'Set the mood',desc:'Choose a design direction that fits the property and the people you want to reach.',img:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85'},{n:'03',title:'Make the reveal',desc:'Generate your staged image, then turn it into a cinematic video tour ready to share.',img:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85'}].map(item => <div key={item.n} className="group bg-white rounded-[1.7rem] overflow-hidden min-w-[min(82vw,390px)] md:min-w-[360px] snap-start shrink-0"><div className="relative overflow-hidden"><SafeImage src={item.img} className="w-full aspect-[5/4] object-cover group-hover:scale-105 transition duration-700" /><span className="absolute top-5 left-5 bg-[#d5fa62] px-3 py-2 rounded-full text-xs font-black">{item.n}</span></div><div className="p-8"><h3 className="text-2xl font-semibold tracking-tight mb-3">{item.title}</h3><p className="text-sm leading-relaxed text-black/55">{item.desc}</p></div></div>)}
          </div>
        </div>
      </section>

      <section id="showcase" className="scroll-mt-20 bg-[#171914] text-white py-16 md:py-36">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-14"><div><p className="text-[#d5fa62] text-xs tracking-[.2em] uppercase font-bold mb-5">A little inspiration</p><h2 className="text-5xl md:text-7xl tracking-[-.07em] leading-none font-semibold">Find your <span className="italic font-normal text-[#d5fa62]">style.</span></h2></div><p className="text-white/50 max-w-sm text-sm leading-relaxed">Different properties call for different stories. Pick a direction and make it your own.</p></div>
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-1 px-1">{SHOWCASE.map((item) => <button key={item.title} onClick={() => { const s = STAGING_STYLES.find(x => x.id === item.style); if (s) chooseStyle(s); startProject(); }} className="group text-left min-w-[min(78vw,340px)] md:min-w-[290px] snap-start shrink-0"><div className="relative overflow-hidden rounded-[1.4rem]"><SafeImage src={item.image} className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition duration-700" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" /><span className="absolute top-5 left-5 text-[9px] tracking-[.2em] font-bold text-white/75">{item.type}</span><span className="absolute bottom-5 left-5 right-5 flex items-end justify-between"><span className="text-xl font-semibold">{item.title}</span><span className="w-9 h-9 rounded-full bg-[#d5fa62] text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition">↗</span></span></div></button>)}</div>
        </div>
      </section>

      <section className="bg-[#e8e6dc] text-[#171914] py-28"><div className="max-w-[1440px] mx-auto px-5 md:px-10 grid lg:grid-cols-2 gap-14 items-center"><div><p className="text-xs tracking-[.2em] uppercase font-bold text-[#68705a] mb-5">Built for better listings</p><h2 className="text-5xl md:text-7xl tracking-[-.07em] leading-[.95] font-semibold mb-8">Sell the feeling.<br /><span className="italic font-normal">Not just the floorplan.</span></h2><p className="text-black/55 leading-relaxed max-w-lg mb-9">Help buyers picture their life in a property before they ever step through the door. Create polished visuals for listings, campaigns and client presentations.</p><button onClick={startProject} className="bg-[#171914] text-white rounded-full px-8 py-5 font-bold text-sm hover:bg-black transition">Create your first visual ↗</button></div><div className="grid grid-cols-2 gap-3"><SafeImage src="https://images.unsplash.com/photo-1600607687939-ce8a6c2518?auto=format&fit=crop&w=800&q=85" className="rounded-2xl w-full aspect-[4/5] object-cover mt-12" /><SafeImage src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85" className="rounded-2xl w-full aspect-[4/5] object-cover" /></div></div></section>

      <section ref={pricingRef} id="pricing" className="bg-[#10110f] text-white py-16 md:py-36 scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="text-center max-w-3xl mx-auto mb-14"><p className="text-[#d5fa62] text-xs tracking-[.2em] uppercase font-bold mb-5">Straightforward plans</p><h2 className="text-5xl md:text-7xl tracking-[-.07em] leading-none font-semibold mb-6">Room to <span className="italic font-normal text-[#d5fa62]">grow.</span></h2><p className="text-white/50">Start for free. Upgrade when your listings demand more.</p><div className="inline-flex bg-white/5 border border-white/10 rounded-full p-1 mt-8"><button onClick={() => setBilling('monthly')} className={`px-5 py-2.5 rounded-full text-xs font-bold ${billing === 'monthly' ? 'bg-[#d5fa62] text-black' : 'text-white/55'}`}>Monthly</button><button onClick={() => setBilling('yearly')} className={`px-5 py-2.5 rounded-full text-xs font-bold ${billing === 'yearly' ? 'bg-[#d5fa62] text-black' : 'text-white/55'}`}>Yearly <span className="ml-1 text-[9px] opacity-70">SAVE 2 MONTHS</span></button></div></div>
          <div className="flex sm:grid sm:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto snap-x snap-mandatory pb-5 -mx-5 px-5 sm:mx-0 sm:px-0">{PLANS.map(plan => { const amount = plan.price === 'Free' ? 'Free' : billing === 'yearly' ? `$${Number(plan.price.slice(1)) * 10}` : plan.price; return <div key={plan.name} className={`relative rounded-[1.6rem] p-6 md:p-7 flex flex-col min-h-[420px] min-w-[min(84vw,340px)] sm:min-w-0 snap-start ${plan.featured ? 'bg-[#d5fa62] text-[#171914] ring-2 ring-[#d5fa62] scale-[1.01]' : 'bg-[#1b1d18] border border-white/10 text-white'}`}>{plan.tag && <span className="absolute -top-3 left-7 bg-white text-black px-3 py-1.5 rounded-full text-[9px] tracking-[.16em] font-black">{plan.tag}</span>}<p className={`text-xs font-bold tracking-[.16em] uppercase mb-4 ${plan.featured ? 'text-black/50' : 'text-white/40'}`}>{plan.name}</p><div className="flex items-baseline gap-2 mb-3"><span className="text-5xl font-semibold tracking-[-.07em]">{amount}</span><span className={`text-xs ${plan.featured ? 'text-black/50' : 'text-white/40'}`}>{plan.price === 'Free' ? 'forever' : billing === 'yearly' ? '/ year' : plan.cadence}</span></div><p className={`text-sm min-h-10 mb-7 ${plan.featured ? 'text-black/60' : 'text-white/50'}`}>{plan.description}</p><button onClick={() => selectPlan(plan.name)} className={`w-full py-4 rounded-full font-bold text-xs transition hover:-translate-y-0.5 ${plan.featured ? 'bg-[#171914] text-white hover:bg-black' : 'bg-white text-black hover:bg-[#d5fa62]'}`}>{plan.price === 'Free' ? 'Start for free' : 'Choose ' + plan.name} ↗</button><div className={`h-px my-7 ${plan.featured ? 'bg-black/15' : 'bg-white/10'}`} /><p className="text-[10px] uppercase tracking-[.16em] font-bold mb-4 opacity-55">Included</p><ul className="space-y-3">{plan.features.map(f => <li key={f} className="flex gap-3 text-xs"><span className="font-bold">✓</span><span className={plan.featured ? 'text-black/70' : 'text-white/65'}>{f}</span></li>)}</ul></div>; })}</div>
          <p className="text-center text-[11px] text-white/30 mt-8">Plan prices shown in USD. Final billing, taxes and credit allowances will be confirmed at checkout.</p>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-[#f2f0e9] text-[#171914] py-28"><div className="max-w-4xl mx-auto px-5 md:px-10"><p className="text-xs tracking-[.2em] uppercase font-bold text-[#68705a] mb-5">Good to know</p><h2 className="text-5xl md:text-6xl tracking-[-.07em] font-semibold mb-12">A few things, <span className="italic font-normal">answered.</span></h2><div className="divide-y divide-black/10">{[{q:'Do I need design experience?',a:'Not at all. Upload a room, choose a style and let VP-Stager do the heavy lifting.'},{q:'Can I use the images in property listings?',a:'Commercial usage is included in the paid Professional, Agency and Enterprise plans. Always follow your local listing and image disclosure rules.'},{q:'Can I create video tours too?',a:'Yes. Once you have a staged image, you can create a cinematic motion tour from the same project.'},{q:'Can I change plans later?',a:'The plan structure is designed to scale from individual agents to busy agencies. Subscription management will be available through the connected billing system.'}].map((f,i)=><details key={i} className="py-6 group"><summary className="flex justify-between gap-6 cursor-pointer list-none text-lg font-semibold">{f.q}<span className="text-2xl font-light group-open:rotate-45 transition">+</span></summary><p className="text-sm text-black/55 leading-relaxed max-w-2xl mt-4">{f.a}</p></details>)}</div></div></section>
      <section className="bg-[#d5fa62] text-[#171914] py-24"><div className="max-w-[1440px] mx-auto px-5 md:px-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-10"><h2 className="text-5xl md:text-7xl tracking-[-.07em] leading-[.93] font-semibold max-w-3xl">The next viewing<br />starts <span className="italic font-normal">right here.</span></h2><button onClick={startProject} className="bg-[#171914] text-white rounded-full px-9 py-5 text-sm font-bold hover:bg-black transition">Start staging ↗</button></div></section>
    </>
  );

  const renderRoomComparison = (large = false) => {
    if (!state.originalImage || !state.stagedImage) return null;
    return (
      <div className={large ? "w-full max-w-[min(94vw,1500px)] mx-auto" : "w-full"}>
        <div className={`relative w-full overflow-hidden rounded-2xl bg-[#e9e8e2] aspect-[4/3] ${large ? "max-h-[78dvh]" : ""}`}>
          <img src={state.stagedImage} alt="Staged room" className="absolute inset-0 w-full h-full object-contain md:object-cover select-none" draggable={false} />
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - comparisonPosition}% 0 0)` }}>
            <img src={state.originalImage} alt="Original room" className="absolute inset-0 w-full h-full object-contain md:object-cover select-none" draggable={false} />
          </div>
          <div className="absolute top-3 left-3 rounded-full bg-black/65 text-white text-[10px] font-bold tracking-wider uppercase px-3 py-2 backdrop-blur-sm">Before</div>
          <div className="absolute top-3 right-3 rounded-full bg-black/65 text-white text-[10px] font-bold tracking-wider uppercase px-3 py-2 backdrop-blur-sm">After</div>
          <div className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_12px_rgba(0,0,0,.35)] pointer-events-none" style={{ left: `${comparisonPosition}%` }}>
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#d5fa62] border-[3px] border-white shadow-xl flex items-center justify-center text-[#171914] font-black">↔</div>
          </div>
          <input aria-label="Compare original and staged room" type="range" min="0" max="100" value={comparisonPosition} onChange={event => setComparisonPosition(Number(event.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-pan-y" />
        </div>
        <div className="flex items-center gap-3 mt-3 px-1">
          <span className="text-[10px] font-bold text-black/45 uppercase">Before</span>
          <input aria-label="Adjust before and after comparison" type="range" min="0" max="100" value={comparisonPosition} onChange={event => setComparisonPosition(Number(event.target.value))} className="w-full h-2 accent-[#71833e] cursor-ew-resize" />
          <span className="text-[10px] font-bold text-black/45 uppercase">After</span>
        </div>
        {!large && <div className="flex items-center justify-between gap-3 mt-3">
          <p className="text-[11px] text-black/40">Slide to compare · tap to expand</p>
          <button onClick={() => setIsPreviewOpen(true)} className="rounded-full border border-black/10 px-4 py-2.5 text-xs font-bold hover:bg-black/5">Full screen ⤢</button>
        </div>}
      </div>
    );
  };

  const renderWorkspace = () => (
    <section ref={workspaceRef} className="min-h-screen bg-[#f0efe9] text-[#171914] pt-24 md:pt-28 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-20">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"><div><button onClick={resetProject} className="text-xs text-black/45 hover:text-black mb-5">← Back to home</button><p className="text-xs tracking-[.2em] uppercase font-bold text-[#78805f] mb-3">Your creative workspace</p><h1 className="text-4xl md:text-6xl tracking-[-.07em] font-semibold">{step === AppStep.PREVIEW ? 'Your tour is ready.' : step === AppStep.VIDEO_GEN ? 'Creating your tour…' : step === AppStep.UPLOAD ? 'Start with a space.' : 'Shape the space.'}</h1></div><div className="flex gap-2 overflow-x-auto pb-1">{['Upload','Design','Export'].map((label,i)=><div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] tracking-wider font-bold uppercase ${activeStep >= i+1 ? 'bg-[#171914] text-white' : 'bg-white text-black/35'}`}><span>{i+1}</span><span className="hidden sm:inline">{label}</span></div>)}</div></div>
        {error && <div className="mb-7 bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">{error}</div>}
        {step === AppStep.UPLOAD && <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-8"><div className="bg-white rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-12 min-h-0 md:min-h-[480px] flex flex-col justify-center"><div className="w-14 h-14 rounded-2xl bg-[#eaf5ce] text-[#46552b] flex items-center justify-center text-2xl mb-8">↑</div><h2 className="text-3xl md:text-4xl tracking-[-.05em] font-semibold mb-3">Bring your room to life.</h2><p className="text-sm text-black/50 max-w-md leading-relaxed mb-9">Upload a well-lit photo of an empty room. Straight walls, clear corners and a level camera angle help create the best result.</p><button onClick={() => uploadRef.current?.click()} className="bg-[#171914] text-white rounded-full px-7 py-4 font-bold text-sm w-fit hover:bg-black">Choose a photo ↗</button><input ref={uploadRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileUpload} className="hidden" /><p className="text-[10px] text-black/35 mt-5">JPG, PNG or WEBP · Up to 20MB</p></div><div className="rounded-[1.5rem] md:rounded-[2rem] overflow-hidden relative min-h-[240px] md:min-h-[380px]"><SafeImage src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><div className="absolute bottom-8 left-8 text-white"><p className="text-[#d5fa62] text-[10px] tracking-[.2em] font-bold mb-2">A GOOD PHOTO MAKES ALL THE DIFFERENCE</p><p className="text-2xl font-semibold max-w-xs">Keep the architecture. Change the atmosphere.</p></div></div></div>}
        {step === AppStep.STAGING && <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-8"><div className="bg-white rounded-[1.5rem] md:rounded-[2rem] p-3 md:p-6"><div className="flex items-center justify-between px-2 py-3"><div><p className="font-semibold">Room preview</p><p className="text-xs text-black/40">{state.stagedImage ? 'Your staged result' : 'Original photo'}</p></div><button onClick={() => setStep(AppStep.UPLOAD)} className="text-xs font-bold text-black/45 hover:text-black">Change photo</button></div><div className="relative rounded-[1.4rem] overflow-hidden bg-[#e9e8e2]">{state.stagedImage ? renderRoomComparison() : state.originalImage && <div className="aspect-[4/3]"><SafeImage src={state.originalImage} className="w-full h-full object-cover" /></div>}{isProcessing && <div className="absolute inset-0 bg-[#111]/70 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center p-8"><div className="w-12 h-12 rounded-full border-2 border-[#d5fa62] border-t-transparent animate-spin mb-6" /><h3 className="text-xl font-semibold mb-2">Working on the details</h3><p className="text-sm text-white/55">{processingMessage}</p></div>}</div>{state.stagedImage && !isProcessing && <div className="mt-5 flex flex-col sm:flex-row gap-3"><button onClick={handleGenerateVideo} className="flex-1 bg-[#171914] text-white rounded-full py-4 font-bold text-sm hover:bg-black">Create cinematic tour · {COST_STAGED_VIDEO} credits ↗</button><a href={state.stagedImage} download="vp-stager-image.png" className="px-6 py-4 rounded-full border border-black/10 text-center text-sm font-bold">Download image ↓</a></div>}</div><div className="bg-white rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-8"><p className="text-xs tracking-[.18em] uppercase font-bold text-[#78805f] mb-2">01 / Choose a direction</p><h2 className="text-2xl font-semibold tracking-tight mb-2">What should it feel like?</h2><p className="text-xs text-black/45 mb-6">Choose a style. You can change it before generating.</p>{state.selectedStyle && !isChangingStyle ? (
              <div className="rounded-2xl border border-[#d5fa62]/60 bg-[#f7f9ef] p-4">
                <div className="flex items-center gap-3">
                  <SafeImage src={state.selectedStyle.thumbnail} alt={state.selectedStyle.name} className="w-16 h-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1"><p className="text-[10px] uppercase tracking-widest font-bold text-[#78805f] mb-1">Direction selected</p><p className="font-semibold">{state.selectedStyle.name}</p><p className="text-xs text-black/45">This style will be used for your staging.</p></div>
                  <span className="text-lg font-bold text-[#687b37]">✓</span>
                </div>
                <button onClick={() => setIsChangingStyle(true)} className="mt-4 text-xs font-bold underline underline-offset-4">Change design direction</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 md:gap-3">{STAGING_STYLES.map(style=><StyleCard key={style.id} style={style} isSelected={state.selectedStyle?.id === style.id} onSelect={chooseStyle} />)}</div>
                {state.selectedStyle && <button onClick={() => setIsChangingStyle(false)} className="w-full mt-3 text-xs font-bold text-black/50">Keep {state.selectedStyle.name} ↗</button>}
              </>
            )}<button onClick={handleGenerateStaging} disabled={!state.selectedStyle || isProcessing || !!state.stagedImage} className="w-full mt-5 md:mt-7 sticky bottom-3 z-20 shadow-[0_8px_30px_rgba(23,25,20,.18)] md:static md:shadow-none bg-[#d5fa62] text-[#171914] rounded-full py-4 font-bold text-sm disabled:opacity-40 hover:bg-[#e3ff91] transition">Generate staging · {COST_STAGED_IMAGE} credits ↗</button>{state.stagedImage && <button onClick={() => setState(prev => ({...prev, stagedImage:null}))} className="w-full mt-3 text-xs text-black/45 hover:text-black">Try another style</button>}</div></div>}
        {(step === AppStep.VIDEO_GEN || step === AppStep.PREVIEW) && <div className="max-w-5xl mx-auto bg-white rounded-[2rem] p-5 md:p-8"><div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"><div><p className="text-xs tracking-[.18em] uppercase font-bold text-[#78805f] mb-2">02 / Your property film</p><h2 className="text-3xl font-semibold tracking-tight">{step === AppStep.PREVIEW ? 'Ready for its close-up.' : 'Rendering the reveal…'}</h2></div><button onClick={() => setStep(AppStep.STAGING)} className="text-xs font-bold text-black/45">← Back to image</button></div><div className="aspect-video rounded-[1.4rem] bg-[#171914] overflow-hidden flex items-center justify-center">{step === AppStep.VIDEO_GEN ? <div className="text-center text-white p-8"><div className="w-14 h-14 rounded-full border-2 border-[#d5fa62] border-t-transparent animate-spin mx-auto mb-6" /><p className="text-xl font-semibold mb-2">A little cinematic magic.</p><p className="text-sm text-white/45">{processingMessage}</p></div> : state.stagedVideoUrl ? <video src={state.stagedVideoUrl} controls autoPlay loop className="w-full h-full object-cover" /> : null}</div>{step === AppStep.PREVIEW && <div className="flex flex-col sm:flex-row gap-3 mt-6"><a href={state.stagedVideoUrl || '#'} download="VP-Stager-Tour.mp4" className="bg-[#171914] text-white rounded-full py-4 px-8 text-center text-sm font-bold">Download video ↓</a><button onClick={resetProject} className="border border-black/10 rounded-full py-4 px-8 text-sm font-bold">Create another project ↗</button></div>}</div>}
      </div>
    </section>
  );

  return <div className="min-h-screen bg-[#10110f] font-sans">{renderHeader()}{step === AppStep.LANDING ? renderLanding() : renderWorkspace()}<footer className="bg-[#10110f] border-t border-white/10 text-white/40 py-10"><div className="max-w-[1440px] mx-auto px-5 md:px-10 flex flex-col md:flex-row justify-between gap-5 text-xs"><span className="text-white font-semibold tracking-tight">VP STAGER<span className="text-[#d5fa62]">.</span></span><span>Virtual staging for the way property is marketed now.</span><span>© 2026 VP-Stager · Privacy · Terms</span></div></footer>
    {isPreviewOpen && state.stagedImage && state.originalImage && <div className="fixed inset-0 z-[120] bg-[#10110f]/95 backdrop-blur-xl flex flex-col justify-center px-3 py-4 md:p-8" onClick={() => setIsPreviewOpen(false)}>
      <div className="flex items-center justify-between w-full max-w-[min(94vw,1500px)] mx-auto mb-3 text-white" onClick={event => event.stopPropagation()}>
        <div><p className="text-[10px] uppercase tracking-[.2em] text-[#d5fa62] font-bold">Room transformation</p><p className="text-sm text-white/65">Drag to reveal the difference</p></div>
        <button onClick={() => setIsPreviewOpen(false)} aria-label="Close expanded preview" className="w-11 h-11 rounded-full bg-white/10 text-white text-2xl">×</button>
      </div>
      <div onClick={event => event.stopPropagation()}>{renderRoomComparison(true)}</div>
      <div className="w-full max-w-[min(94vw,1500px)] mx-auto flex items-center justify-between text-white/50 text-xs mt-4"><span>← Original</span><span>Staged result →</span></div>
    </div>}
    {showPlanDialog && <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 md:p-5" onClick={() => setShowPlanDialog(false)}><div onClick={e => e.stopPropagation()} className="bg-[#f2f0e9] text-[#171914] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-10 max-w-md w-full max-h-[85dvh] overflow-y-auto shadow-2xl"><button onClick={() => setShowPlanDialog(false)} className="float-right text-2xl">×</button><p className="text-[10px] tracking-[.2em] uppercase font-black text-[#78805f] mb-4">Your next step</p><h3 className="text-3xl font-semibold tracking-[-.05em] mb-3">{selectedPlan} plan.</h3><p className="text-sm text-black/55 leading-relaxed mb-7">You’ve selected the {selectedPlan} plan. The subscription checkout and account activation will be connected when the billing service is configured.</p><div className="bg-white rounded-xl p-4 text-xs text-black/55 mb-7">Selected billing: <strong className="text-black">{billing}</strong><br />Plan: <strong className="text-black">{selectedPlan}</strong></div><button onClick={() => { setShowPlanDialog(false); startProject(); }} className="w-full bg-[#171914] text-white rounded-full py-4 font-bold text-sm">Try the workspace first ↗</button><p className="text-[10px] text-black/35 text-center mt-4">No payment has been taken.</p></div></div>}
  </div>;
};

export default App;
