import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { FilterCoffee } from './components/FilterCoffee';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { GuestWords } from './components/GuestWords';
import { Hero } from './components/Hero';
import { KolamDivider } from './components/KolamDivider';
import { LeafJourney } from './components/LeafJourney';
import { MenuSection } from './components/MenuSection';
import { MobileStickyBar } from './components/MobileStickyBar';
import { Navbar } from './components/Navbar';
import { OpeningCurtain } from './components/OpeningCurtain';
import { VisitSection } from './components/VisitSection';
import { CrmApp } from './components/crm/CrmApp';
import { useCafeStore } from './lib/cafeStore';
import { getCafeStatus, type CafeStatus } from './lib/hours';
import { gsap, ScrollTrigger, usePrefersReducedMotion } from './lib/motion';

function getCurrentPath(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [routePath, setRoutePath] = useState<string>(() => getCurrentPath());
  const isCrmRoute = routePath === '/crm';

  const [store, updateStore] = useCafeStore();
  const [showCurtain, setShowCurtain] = useState<boolean>(
    () => !reducedMotion && !isCrmRoute
  );
  const [revealReady, setRevealReady] = useState<boolean>(
    () => reducedMotion || isCrmRoute
  );
  const [fromCurtain, setFromCurtain] = useState<boolean>(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [status, setStatus] = useState<CafeStatus>(() =>
    getCafeStatus(new Date(), store.settings.serviceWindows)
  );

  const logoDockRef = useRef<HTMLDivElement>(null);

  // Sync browser back/forward navigation between '/' and '/crm'
  useEffect(() => {
    const onPopState = () => setRoutePath(getCurrentPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((path: '/' | '/crm') => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    setRoutePath(path);
    if (path === '/crm') {
      setShowCurtain(false);
      setRevealReady(true);
    } else {
      setScrolledPastHero(false);
      setShowCurtain(false);
      setRevealReady(true);
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, []);

  // Refresh IST status & morning/evening mood periodically or when settings change
  useEffect(() => {
    const sync = () => {
      const next = getCafeStatus(new Date(), store.settings.serviceWindows);
      setStatus(next);
      document.documentElement.dataset.mood = next.mood;
    };
    sync();
    const id = window.setInterval(sync, 30_000);
    return () => window.clearInterval(id);
  }, [store.settings.serviceWindows]);

  // If reduced motion turns on while curtain is showing, bypass curtain immediately
  useEffect(() => {
    if (reducedMotion && showCurtain) {
      setShowCurtain(false);
      setRevealReady(true);
    }
  }, [reducedMotion, showCurtain]);

  // Lenis smooth scroll synchronized with GSAP ScrollTrigger (public site only)
  useEffect(() => {
    if (reducedMotion || isCrmRoute) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion, isCrmRoute]);

  const handleCurtainComplete = useCallback(() => {
    setFromCurtain(true);
    setShowCurtain(false);
    setRevealReady(true);
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const handleScrollStateChange = useCallback((pastHero: boolean) => {
    setScrolledPastHero(pastHero);
  }, []);

  if (isCrmRoute) {
    return (
      <CrmApp
        store={store}
        status={status}
        onUpdateStore={updateStore}
        onBackToSite={() => navigateTo('/')}
      />
    );
  }

  return (
    <div className="relative min-h-screen">
      {showCurtain && <OpeningCurtain onComplete={handleCurtainComplete} />}

      <Navbar
        ref={logoDockRef}
        status={status}
        scrolledPastHero={scrolledPastHero}
      />

      <main>
        <Hero
          status={status}
          revealReady={revealReady}
          fromCurtain={fromCurtain}
          reducedMotion={reducedMotion}
          logoDockRef={logoDockRef}
          onScrollStateChange={handleScrollStateChange}
        />

        <LeafJourney reducedMotion={reducedMotion} />

        <KolamDivider variant="diamond" reducedMotion={reducedMotion} />

        <MenuSection
          reducedMotion={reducedMotion}
          items={store.menuItems}
          praisedDish={store.settings.praisedDish}
        />

        <FilterCoffee reducedMotion={reducedMotion} />

        <GuestWords reducedMotion={reducedMotion} />

        <KolamDivider variant="lotus" reducedMotion={reducedMotion} />

        <GallerySection reducedMotion={reducedMotion} />

        <KolamDivider variant="knot" reducedMotion={reducedMotion} />

        <VisitSection
          status={status}
          serviceWindows={store.settings.serviceWindows}
          whatsappNumber={store.settings.whatsappNumber}
        />
      </main>

      <Footer
        reducedMotion={reducedMotion}
        onOpenCrm={() => navigateTo('/crm')}
      />

      <MobileStickyBar />
    </div>
  );
}

export default App;
