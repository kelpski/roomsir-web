import { useEffect } from 'react';
import { ConsentManager } from './components/Consent';
import { Footer } from './components/Footer';
import { JourneyScrubber } from './components/JourneyScrubber';
import { Nav } from './components/Nav';
import { Journey } from './chapters/Journey';
import { AppShowcase } from './chapters/AppShowcase';
import { About, Contact, Destination, Faq } from './chapters/Closing';
import { Explore } from './chapters/Explore';
import { Network } from './chapters/Network';
import { Partners } from './chapters/Partners';
import { Travelers } from './chapters/Travelers';
import { ActiveChapterContext, useActiveChapterSource } from './lib/useActiveChapter';
import { ScrollTrigger, scrollToId } from './lib/motion';

/** Scroll to the URL hash once pinned sections have measured themselves. */
function scrollToHash(instant: boolean) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return false;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const target = document.getElementById(id);
      // hidden targets (e.g. the collapsed inquiry form) scroll to their section
      const visible = target && target.offsetParent !== null ? id : target?.closest('section')?.id;
      if (visible) scrollToId(visible, { instant });
    }),
  );
  return true;
}

export function App() {
  const chapter = useActiveChapterSource();

  useEffect(() => {
    // Refresh → start of the journey; deep link → that chapter.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!scrollToHash(true)) window.scrollTo(0, 0);

    const onHash = () => scrollToHash(false);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, []);

  return (
    <ActiveChapterContext.Provider value={chapter}>
      <Nav />
      <JourneyScrubber />
      <main id="main" tabIndex={-1}>
        <Journey />
        <AppShowcase />
        <Network />
        <Explore />
        <Travelers />
        <Partners />
        <About />
        <Faq />
        <Destination />
        <Contact />
      </main>
      <Footer />
      <ConsentManager />
    </ActiveChapterContext.Provider>
  );
}
