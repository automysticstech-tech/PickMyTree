import { mediaUrl } from '@/lib/cinema-media';
import { useEffect, type ReactNode } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Link } from 'wouter';
import { useListPublicTrees } from '@workspace/api-client-react';
import { BRAND_NAME, brandLogoUrl, useSeo } from '@/lib/brand';
import { useCinemaMetadata } from '@/components/cinema/seo';
import { useSiteLanguage } from '@/components/cinema/language';
import { useJourneyPlayback } from '@/components/cinema/playback';
import { chapters, cues, description, type ChapterId, type Cue, type Localized } from '@/components/cinema/timeline';
import '@/components/cinema/cinema.css';

const actions: Partial<Record<NonNullable<Cue['action']>, { href: string; label: Localized }>> = {
  choose: { href: '/adopt', label: ['Pick your tree', 'மரத்தைத் தேர்வுசெய்க'] },
  identity: { href: '/tree-passport', label: ['Explore the Tree Passport', 'மரப் பதிவேட்டை அறியுங்கள்'] },
  care: { href: '/portal', label: ['View my tree updates', 'என் மரத்தின் தகவல்கள்'] },
  visit: { href: '/contact?kind=visit', label: ['Plan your orchard visit', 'தோட்டப் பயணத்தைத் திட்டமிடுங்கள்'] },
  harvest: { href: '/how-it-works', label: ['How harvest works', 'அறுவடை முறையை அறியுங்கள்'] },
  delivery: { href: '/portal', label: ['View delivery updates', 'விநியோகத் தகவல்களைப் பாருங்கள்'] },
  closing: { href: '/adopt', label: ['Pick your tree today', 'இன்றே மரத்தைத் தேர்வுசெய்க'] },
};

function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  return <><span className="sr-only">{text}</span><span aria-hidden="true">
    {text.split(/\s+/u).map((word, index) => (
      <span className="journey-word-mask" key={index}>
        <span className="journey-word" style={{ animationDelay: `${delay + Math.min(index, 6) * 145}ms` }}>{word}</span>
        {'\u00a0'}
      </span>
    ))}
  </span></>;
}

function TreeProfile() {
  const { t } = useSiteLanguage();
  const tree = useListPublicTrees({}).data?.[0];
  if (!tree) return null;
  return <Link className="journey-profile" href={`/adopt/${tree.id}`}>
    <span>{t('Public tree profile', 'மரத்தின் பொதுப் பக்கம்')}</span>
    <strong>{tree.name} <span>· {tree.treeCode}</span></strong>
    <ArrowUpRight size={16} aria-hidden="true" />
  </Link>;
}

const whatsappNumber = import.meta.env.VITE_PUBLIC_WHATSAPP_NUMBER as string | undefined;
const whatsappUrl = whatsappNumber && /^\+[1-9]\d{7,14}$/.test(whatsappNumber)
  ? `https://wa.me/${whatsappNumber.slice(1)}` : null;

function FilmActions({ cue, explore }: { cue: Cue; explore: () => void }) {
  const { t } = useSiteLanguage();
  if (cue.action === 'opening') return <a className="journey-scroll" href="#story" onClick={explore}>
    {t('Scroll to discover', 'தொடர்ந்து அறியுங்கள்')} <ArrowDown size={16} aria-hidden="true" />
  </a>;
  const action = cue.action && actions[cue.action];
  if (!action) return null;
  return <div className="journey-actions">
    <Link className="journey-button" href={action.href}>{t(...action.label)} <ArrowUpRight size={17} aria-hidden="true" /></Link>
    {cue.action === 'closing' && <Link className="journey-button journey-button-outline" href="/adopt">
      {t('Discover our trees', 'எங்கள் மரங்களைக் காணுங்கள்')}
    </Link>}
    {cue.action === 'delivery' && <Link className="journey-button journey-button-outline" href="/contact">
      {t('Contact the orchard team', 'தோட்டக் குழுவைத் தொடர்புகொள்ளுங்கள்')}
    </Link>}
    {cue.action === 'delivery' && whatsappUrl && <a className="journey-button journey-button-outline" href={whatsappUrl}>
      {t('Enquire on WhatsApp', 'WhatsApp மூலம் தொடர்புகொள்ளுங்கள்')}
    </a>}
  </div>;
}

function ChapterNavigation({ current, explore }: { current: ChapterId; explore: () => void }) {
  const { t } = useSiteLanguage();
  const label = t('Film chapters', 'திரைப்பட அத்தியாயங்கள்');
  const chapter = chapters.find((item) => item.id === current);
  const links = (onSelect?: () => void) => chapters.map((chapter, index) => (
    <li key={chapter.id}><a href={`#${chapter.id}`} onClick={() => { explore(); onSelect?.(); }}
      aria-current={current === chapter.id ? 'location' : undefined}>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> {t(...chapter.label)}
    </a></li>
  ));
  return <>
    <nav className="journey-rail" aria-label={label}><ol>{links()}</ol></nav>
    <details className="journey-menu">
      <summary aria-label={chapter ? `${label} · ${t(...chapter.label)}` : label}>
        <span>{chapter ? t(...chapter.label) : t('Chapters', 'அத்தியாயங்கள்')}</span>
      </summary>
      <nav aria-label={label}><ol>{links(() => {
        document.querySelector<HTMLDetailsElement>('.journey-menu')?.removeAttribute('open');
      })}</ol></nav>
    </details>
  </>;
}

function BrandTitle({ closing = false }: { closing?: boolean }) {
  return <div className="journey-brand">
    {brandLogoUrl
      ? <img src={brandLogoUrl} alt={BRAND_NAME} height={closing ? 72 : 54} />
      : <span>{BRAND_NAME}</span>}
  </div>;
}

function Panel({ cue, index, current, explore, replayCount }: { cue: Cue; index: number; current: boolean; explore: () => void; replayCount: number }) {
  const { t } = useSiteLanguage();
  const first = cue.action === 'opening';
  const last = cue.action === 'closing';
  const startsChapter = cues[index - 1]?.chapter !== cue.chapter;
  const Heading = first ? 'h1' : 'h2';
  let opening: ReactNode;
  if (cue.openingBeat === 'values') {
    const values = [t('Nature.', 'இயற்கை.'), t('Family.', 'குடும்பம்.'), t('Health.', 'ஆரோக்கியம்.'), t('Trust.', 'நம்பிக்கை.')];
    opening = <p className="journey-values">
      <span className="sr-only">{values.join(' ')}</span>
      {values.map((word, index) => <span key={word} aria-hidden="true" style={{ animationDelay: `${index * 620}ms` }}>{word}</span>)}
    </p>;
  }
  return (
    <section id={startsChapter ? cue.chapter : undefined} data-journey-cue={cue.frame}
      aria-labelledby={cue.title ? `journey-heading-${index}` : undefined}
      className={`journey-panel journey-panel-${cue.chapter}${cue.openingBeat ? ` journey-opening-${cue.openingBeat}` : ''} journey-align-${cue.side ?? 'left'}${current ? ' is-current' : ''}`}>
      <div className="journey-copy" key={cue.chapter === 'opening' ? replayCount : undefined}>
        {cue.eyebrow && <p className="journey-kicker">{t(...cue.eyebrow)}</p>}
        {opening}
        {(first || last) && <BrandTitle closing={last} />}
        {cue.title && <Heading id={`journey-heading-${index}`}>
          <Words text={t(...cue.title)} />
          {cue.middle && <span className="journey-heading-line"><Words text={t(...cue.middle)} delay={210} /></span>}
          {cue.accent && <em><Words text={t(...cue.accent)} delay={cue.middle ? 420 : 180} /></em>}
        </Heading>}
        {cue.body && <p className="journey-body">{t(...cue.body)}</p>}
        {cue.action === 'identity' && <TreeProfile />}
        <FilmActions cue={cue} explore={explore} />
        {last && <p className="journey-credit">Powered By Automystics Technologies Pvt Ltd</p>}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { language, t } = useSiteLanguage();
  const title = t('Pick My Tree — Your Tree. Your Harvest. Your Happiness.', 'Pick My Tree — உங்கள் மரம். உங்கள் அறுவடை. உங்கள் மகிழ்ச்சி.');
  const intro = t(...description);
  useSeo(title, intro);
  useCinemaMetadata(title, intro, language);
  useEffect(() => {
    document.documentElement.lang = language;
    return () => { document.documentElement.lang = 'en'; };
  }, [language]);

  const film = useJourneyPlayback();
  const cue = cues[film.active];
  return (
    <div className={`cinema journey${film.staticMode ? ' journey-static' : ''}`} lang={language} data-mode={film.mode} data-phase={film.phase} data-frame-ready={film.videoReady}>
      <div className="journey-stage" data-chapter={cue.chapter} data-opening-beat={cue.openingBeat} data-side={cue.side ?? 'left'}>
        {cue.preserveGroup && <div className="journey-portrait-backdrop" aria-hidden="true"
          style={{ backgroundImage: `url("${mediaUrl(cue.poster, 'webp')}")` }} />}
        <img className="journey-poster" src={mediaUrl(film.poster, 'webp')} alt="" decoding="async"
          srcSet={film.poster === 'opening' ? `${mediaUrl('opening-mobile', 'webp')} 720w, ${mediaUrl('opening', 'webp')} 1280w` : undefined}
          sizes="100vw" fetchPriority="high" />
        <canvas ref={film.surface} className={film.videoReady ? 'journey-video-ready' : ''} aria-hidden="true" />
        {film.enabled && <video src={film.source} ref={film.player} className="journey-decoder"
          muted defaultMuted playsInline preload={film.mode === 'automatic' ? 'auto' : 'metadata'}
          disablePictureInPicture
          aria-hidden="true"
          onLoadedMetadata={film.syncMedia}
          onLoadedData={film.syncMedia}
          onCanPlay={film.syncMedia}
          onSeeked={film.syncMedia}
          onWaiting={film.waitForMedia}
          onPlaying={film.mediaPlaying}
          onEnded={film.syncMedia}
          onError={() => film.setFailed(true)} />}
        <div className="journey-shade" />
        <ChapterNavigation current={cue.chapter} explore={film.explore} />
        <div className="journey-tools">
          <Link className="journey-skip" href="/adopt" aria-label={t('Skip film and explore trees', 'திரைப்படத்தைத் தவிர்த்து மரங்களைக் காணுங்கள்')}>
            <span className="journey-skip-wide">{t('Skip film · Explore trees', 'திரைப்படத்தைத் தவிர்த்து மரங்களைக் காணுங்கள்')}</span>
            <span className="journey-skip-small">{t('Explore trees', 'மரங்களைக் காணுங்கள்')}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          {film.canRetry && <button type="button" data-journey-playback className="journey-retry" onClick={film.retry}
            aria-label={t('Video unavailable. Retry film', 'திரைப்படம் கிடைக்கவில்லை. மீண்டும் முயலுங்கள்.')}>
            <RotateCcw size={16} aria-hidden="true" /> {t('Retry film', 'மீண்டும் முயலுங்கள்')}
          </button>}
          {film.canAnimate && film.autoplayBlocked && film.mode !== 'finished' && (
            <button type="button" data-journey-playback className="journey-start" onClick={film.togglePause}
              aria-label={t('Start cinematic journey', 'திரைப்படப் பயணத்தைத் தொடங்குங்கள்')}>
              <Play size={16} aria-hidden="true" />
              <span>{t('Start cinematic journey', 'திரைப்படப் பயணத்தைத் தொடங்குங்கள்')}</span>
            </button>
          )}
          {film.canAnimate && !film.autoplayBlocked && (film.mode === 'finished'
            ? <button type="button" data-journey-playback onClick={film.replay} aria-label={t('Replay cinematic journey', 'திரைப்படப் பயணத்தை மீண்டும் தொடங்குங்கள்')}>
              <RotateCcw size={16} aria-hidden="true" />
            </button>
            : <button type="button" data-journey-playback onClick={film.togglePause}
              aria-label={film.mode === 'automatic' ? t('Pause cinematic journey', 'திரைப்படப் பயணத்தை இடைநிறுத்துங்கள்') : t('Resume cinematic journey', 'திரைப்படப் பயணத்தைத் தொடருங்கள்')}>
              {film.mode === 'automatic' ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>)}
        </div>
      </div>
      <div className="journey-track" ref={film.track}>
        {cues.map((item, index) => <Panel key={item.frame} cue={item} index={index} current={index === film.active} explore={film.explore} replayCount={film.replayCount} />)}
      </div>
    </div>
  );
}
