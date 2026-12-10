import { useEffect } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Leaf, MapPin, PackageCheck, Sprout, Truck } from 'lucide-react';
import { Link } from 'wouter';
import { useListPublicTrees } from '@workspace/api-client-react';
import { IMAGES, SPECIES, useSeo } from '@/lib/brand';
import { Skeleton } from '@/components/ui/skeleton';
import { useCinemaMetadata } from '@/components/cinema/seo';
import { useSiteLanguage } from '@/components/cinema/language';
import { Film, useGrowthPlayback } from '@/components/cinema/playback';
import {
  care, closing, delivery, growth, growthDuration, growthStages, harvest, identity,
  mediaUrl, opening, selection, visit, type Localized, type Scene,
} from '@/components/cinema/timeline';
import '@/components/cinema/cinema.css';

function SceneLink({ scene, primary = false }: { scene: Scene; primary?: boolean }) {
  const { t } = useSiteLanguage();
  if (!scene.cta) return null;
  return <Link className={primary ? 'cinema-button cinema-button-gold' : 'cinema-link'} href={scene.cta.href}>
    {t(...scene.cta.label)} <ArrowUpRight size={16} aria-hidden="true" />
  </Link>;
}

function Hero() {
  const { t } = useSiteLanguage();
  return (
    <section className="cinema-hero" aria-labelledby="opening-heading">
      <Film media={opening.media} hero />
      <div className="cinema-hero-shade" />
      <div className="cinema-wrap cinema-hero-content">
        <p className="cinema-kicker"><span />{t(...opening.label)}</p>
        <h1 id="opening-heading">
          {t(...opening.heading)}
          <em>{t('A connection with nature.', 'இயற்கையுடன் ஓர் அழகான உறவு!')}</em>
        </h1>
        <p className="cinema-hero-summary">{t(...opening.body)}</p>
        <div className="cinema-actions">
          <SceneLink scene={opening} primary />
          <a className="cinema-button cinema-button-outline" href="#journey">{t('Discover how it works', 'எப்படிச் செயல்படுகிறது?')} <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="cinema-wrap cinema-hero-edge">
        <a href="#journey" aria-label={t('Continue to the orchard journey', 'தோட்டப் பயணத்தைத் தொடருங்கள்')}><ArrowDown size={19} aria-hidden="true" /></a>
        <span>{t('Nature. Family. Health. Trust.', 'இயற்கை. குடும்பம். ஆரோக்கியம். நம்பிக்கை.')}</span>
      </div>
    </section>
  );
}

function TreeDiscovery() {
  const { t } = useSiteLanguage();
  const trees = useListPublicTrees({});
  const list = trees.data?.slice(0, 3) ?? [];
  return (
    <section className="cinema-catalogue cinema-wrap" id="choose" aria-labelledby="choose-heading">
      <div className="cinema-catalogue-intro">
        <div className="cinema-copy">
          <p className="cinema-kicker"><span />{t(...selection.label)}</p>
          <h2 id="choose-heading">{t(...selection.heading)}</h2>
          <p>{t(...selection.body)}</p>
          <Link className="cinema-link" href="/adopt">{t('Explore the tree catalogue', 'மரப் பட்டியலைப் பாருங்கள்')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="cinema-catalogue-film"><Film media={selection.media} /></div>
      </div>
      <div className="cinema-trees">
        {trees.isLoading && <Skeleton className="h-44 w-full" aria-label={t('Loading trees', 'மரங்கள் ஏற்றப்படுகின்றன')} />}
        {trees.isError && <div className="cinema-empty" role="status">
          <p>{t('The catalogue could not load.', 'மரப் பட்டியலை ஏற்ற முடியவில்லை.')}</p>
          <button className="cinema-link" type="button" onClick={() => void trees.refetch()}>{t('Try again', 'மீண்டும் முயலுங்கள்')}</button>
        </div>}
        {trees.isSuccess && !list.length && <div className="cinema-empty">
          <p>{t('The orchard team can help you find a tree for your family.', 'உங்கள் குடும்பத்திற்கு ஏற்ற மரத்தைக் கண்டுபிடிக்கத் தோட்டக் குழு உதவும்.')}</p>
          <Link className="cinema-link" href="/contact">{t('Ask about availability', 'கிடைக்கும் மரங்களைப் பற்றி கேளுங்கள்')} <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>}
        {list.map((tree) => {
          const realImage = tree.images?.[0]?.url ?? tree.image;
          const illustrative = !realImage || tree.images?.[0]?.isIllustrative;
          const image = realImage ?? SPECIES.find((species) => species.key === tree.species)?.image ?? IMAGES.heroOrchard;
          return (
            <article className="cinema-tree" key={tree.id}>
              <img src={image} alt={illustrative ? t('Illustrative orchard image', 'விளக்கத்திற்கான தோட்டப் படம்') : tree.name} loading="lazy" decoding="async" />
              <div>
                <p className="cinema-tree-code">{tree.treeCode} · {tree.variety}</p>
                <h3>{tree.name}</h3>
                <p className="cinema-tree-location"><MapPin size={14} aria-hidden="true" />{tree.farmName}{tree.age && ` · ${tree.age}`}</p>
                <Link className="cinema-link" href={`/adopt/${tree.id}`}>
                  {tree.adoptionEligible ? t('Pick this tree', 'இந்த மரத்தைத் தேர்வுசெய்க') : t('View tree and availability', 'மரத்தையும் கிடைக்கும் நிலையையும் பாருங்கள்')}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function StoryChapter({ scene, children }: { scene: Scene; children?: React.ReactNode }) {
  const { t } = useSiteLanguage();
  return (
    <section id={scene.id} className={`cinema-chapter ${scene.alignment === 'right' ? 'cinema-chapter-reversed' : ''}`}
      aria-labelledby={`${scene.id}-heading`}>
      <div className="cinema-wrap cinema-chapter-grid">
        <div className="cinema-chapter-film"><Film media={scene.media} /></div>
        <div className="cinema-copy">
          <p className="cinema-kicker"><span />{t(...scene.label)}</p>
          <h2 id={`${scene.id}-heading`}>{t(...scene.heading)}</h2>
          <p>{t(...scene.body)}</p>
          {children}
          <SceneLink scene={scene} />
        </div>
      </div>
    </section>
  );
}

function GrowthChapter() {
  const { t } = useSiteLanguage();
  const { track, video, slider, active, enabled, pinned, source, ready, setReady, setFailed, seek, sync } = useGrowthPlayback();
  return (
    <section ref={track} id="growth" className={`cinema-growth ${pinned ? 'cinema-growth-pinned' : ''}`} aria-labelledby="growth-heading">
      <div className="cinema-growth-stage">
        <img src={mediaUrl(growth.media, 'webp')} alt="" className="film-image" loading="lazy" decoding="async" />
        {enabled && <video ref={video} src={source} aria-hidden="true" playsInline muted preload="auto"
          className={ready ? 'growth-video-ready' : ''} onLoadStart={() => setReady(false)} onLoadedData={() => setReady(true)}
          onLoadedMetadata={sync} onSeeked={sync} onError={() => setFailed(true)} />}
        <div className="cinema-growth-shade" />
        <div className="cinema-wrap cinema-growth-copy">
          <p className="cinema-kicker"><span />{t(...growth.label)}</p>
          <h2 id="growth-heading">{t(...growth.heading)}</h2>
          <p>{t(...growth.body)}</p>
          {enabled ? (
            <div className="cinema-growth-controls">
              <span data-testid="growth-caption">{t(...growthStages[active].label)}</span>
              <input ref={slider} type="range" min={0} max={growthDuration} step={1 / 24} defaultValue={0}
                aria-label={t('Explore growth stages', 'வளர்ச்சிப் படிகளைப் பாருங்கள்')} aria-valuetext={t(...growthStages[active].label)}
                onChange={(event) => seek(event.currentTarget.valueAsNumber, false)} />
            </div>
          ) : (
            <p className="cinema-growth-summary">{t('Seed → Roots → Sapling → Mature tree → Flowering → Fruit', 'விதை → வேர் → இளம் தளிர் → முழு மரம் → பூக்கள் → பழம்')}</p>
          )}
        </div>
      </div>
    </section>
  );
}

function PublicIdentityPreview() {
  const { t } = useSiteLanguage();
  const { data } = useListPublicTrees({});
  const tree = data?.[0];
  if (!tree) return null;
  const photo = tree.images?.[0]?.url ?? tree.image;
  return (
    <Link className="cinema-identity-preview" href={`/adopt/${tree.id}`}>
      {photo && <img src={photo} alt="" loading="lazy" />}
      <span><strong>{tree.name}</strong><span>{tree.treeCode} · {t('Public tree profile', 'மரத்தின் பொதுப் பக்கம்')}</span></span>
      <ArrowUpRight size={17} aria-hidden="true" />
    </Link>
  );
}

function CarePreview() {
  const { t } = useSiteLanguage();
  return (
    <details className="cinema-care-preview">
      <summary>{t('Preview the dashboard', 'கணக்கின் முன்னோட்டம்')}</summary>
      <p>{t('Demonstration. The dashboard shows updates the farm has recorded for your own tree.', 'மாதிரி முன்னோட்டம். உங்கள் மரத்திற்காகப் பண்ணை பதிவு செய்த தகவல்களைக் கணக்கில் காணலாம்.')}</p>
      <ul>
        <li>{t('Maintenance notes and growth photographs', 'பராமரிப்புக் குறிப்புகளும் வளர்ச்சிப் படங்களும்')}</li>
        <li>{t('Seasonal updates and harvest records', 'பருவத் தகவல்களும் அறுவடைப் பதிவுகளும்')}</li>
      </ul>
    </details>
  );
}

const journeyLinks: { id: string; label: Localized }[] = [
  { id: selection.id, label: ['Choose', 'தேர்வுசெய்க'] },
  { id: growth.id, label: ['Follow its growth', 'வளர்ச்சியைக் காணுங்கள்'] },
  { id: visit.id, label: ['Visit the orchard', 'தோட்டத்திற்கு வாருங்கள்'] },
  { id: harvest.id, label: ['Share the harvest', 'அறுவடையைப் பகிருங்கள்'] },
];

const deliverySteps = [
  { icon: Sprout, label: ['Harvest', 'அறுவடை'] as const },
  { icon: Leaf, label: ['Inspect', 'தரச் சோதனை'] as const },
  { icon: PackageCheck, label: ['Pack', 'பொதியிடுதல்'] as const },
  { icon: Truck, label: ['Deliver', 'விநியோகம்'] as const },
];

function DeliveryChapter() {
  const { t } = useSiteLanguage();
  return (
    <section id={delivery.id} className="cinema-delivery cinema-wrap" aria-labelledby="delivery-heading">
      <div className="cinema-copy">
        <p className="cinema-kicker"><span />{t(...delivery.label)}</p>
        <h2 id="delivery-heading">{t(...delivery.heading)}</h2>
        <p>{t(...delivery.body)}</p>
        <ol>{deliverySteps.map(({ icon: Icon, label }) => <li key={label[0]}><Icon size={19} aria-hidden="true" />{t(label[0], label[1])}</li>)}</ol>
        <SceneLink scene={delivery} />
      </div>
      <img src={mediaUrl(delivery.media, 'webp')} alt={t('Fresh mangoes gathered in a woven basket', 'கூடையில் சேகரிக்கப்பட்ட புதிய மாம்பழங்கள்')} loading="lazy" decoding="async" />
    </section>
  );
}

function ClosingChapter() {
  const { t } = useSiteLanguage();
  return (
    <section className="cinema-closing" aria-labelledby="closing-heading">
      <img src={mediaUrl(closing.media, 'webp')} alt="" className="film-image" loading="lazy" decoding="async" />
      <div className="cinema-closing-shade" />
      <div className="cinema-wrap cinema-closing-content">
        <img className="cinema-brand" src={`${import.meta.env.BASE_URL}logo.svg`} alt="Pick My Tree" width={62} height={62} />
        <h2 id="closing-heading">{t(...closing.heading)}</h2>
        <p>{t(...closing.body)}</p>
        <div className="cinema-actions">
          <SceneLink scene={closing} primary />
          <Link className="cinema-button cinema-button-outline" href="/contact">{t('Talk to our team', 'எங்கள் குழுவைத் தொடர்புகொள்ளுங்கள்')}</Link>
        </div>
        <p className="cinema-partner">Powered By Automystics Technologies Pvt Ltd</p>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { language, t } = useSiteLanguage();
  const title = t('Pick My Tree — Your Tree. Your Harvest. Your Happiness.', 'Pick My Tree — உங்கள் மரம். உங்கள் அறுவடை. உங்கள் மகிழ்ச்சி.');
  const description = t(...opening.body);
  useSeo(title, description);
  useCinemaMetadata(title, description, language);
  useEffect(() => {
    document.documentElement.lang = language;
    return () => { document.documentElement.lang = 'en'; };
  }, [language]);
  return (
    <div className="cinema" lang={language}>
      <Hero />
      <nav className="cinema-journey" id="journey" aria-label={t('Orchard journey', 'தோட்டப் பயணம்')}>
        <div className="cinema-wrap">
          {journeyLinks.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>{t(...label)}<ArrowUpRight size={15} aria-hidden="true" /></a>
          ))}
        </div>
      </nav>
      <TreeDiscovery />
      <StoryChapter scene={identity}><PublicIdentityPreview /></StoryChapter>
      <GrowthChapter />
      <StoryChapter scene={care}><CarePreview /></StoryChapter>
      <StoryChapter scene={visit} />
      <StoryChapter scene={harvest} />
      <DeliveryChapter />
      <ClosingChapter />
    </div>
  );
}
