import { BRAND_NAME, brandLogoUrl } from '@/lib/brand';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { getGetMeQueryKey, useGetMe } from '@workspace/api-client-react';
import { ArrowUpRight, ChevronDown, Menu, Tractor, X } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { canManageFarms } from '@/lib/manage';
import { LanguageSwitcher, useSiteLanguage } from '@/components/cinema/language';

const NAV = [
  { href: '/', label: 'Home', tamil: 'முகப்பு' },
  { href: '/adopt', label: 'Trees', tamil: 'மரங்கள்' },
  { href: '/farms', label: 'Farms', tamil: 'தோட்டங்கள்' },
  { href: '/how-it-works', label: 'How it works', tamil: 'செயல்முறை' },
  { href: '/gift', label: 'Gifts', tamil: 'பரிசுகள்' },
];
const MORE = [
  { href: '/tree-passport', label: 'Tree Passport', tamil: 'மரப் பதிவேடு' },
  { href: '/transparency', label: 'Transparency', tamil: 'வெளிப்படைத்தன்மை' },
  { href: '/learn', label: 'Learn', tamil: 'அறிந்துகொள்ளுங்கள்' },
  { href: '/nourish', label: 'Nourish', tamil: 'ஊட்டம்' },
  { href: '/corporate-gifting', label: 'Corporate gifting', tamil: 'நிறுவனப் பரிசுகள்' },
  { href: '/faq', label: 'FAQ', tamil: 'கேள்விகள்' },
  { href: '/contact', label: 'Contact', tamil: 'தொடர்பு' },
];

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={cn('flex items-center', light ? 'text-ivory' : 'text-emerald')}>
      {brandLogoUrl
        ? <img src={brandLogoUrl} alt={BRAND_NAME} className="h-10 w-auto max-w-44 object-contain" />
        : <span className="font-display text-xl font-semibold tracking-wide">{BRAND_NAME}</span>}
    </span>
  );
}

function isActiveFor(location: string, href: string) {
  return href === '/' ? location === '/' : location.startsWith(href);
}

function Header() {
  const [location] = useLocation();
  const cinema = location === '/';
  const { language, t } = useSiteLanguage();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => isActiveFor(location, href);
  const [scrolled, setScrolled] = useState(false);
  const { data: me } = useGetMe({ query: { retry: false, queryKey: getGetMeQueryKey() } });
  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header lang={language} className={cn('site-header sticky top-0 z-40 border-b transition-colors duration-300',
      cinema ? 'is-cinema -mb-[72px]' : 'border-border bg-card', cinema && !scrolled && !open && 'is-transparent', scrolled && 'shadow-md')}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false);
          document.getElementById('site-menu-toggle')?.focus();
        }
      }}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-2 px-5 md:px-8">
        <Link href="/" className="shrink-0" data-testid="link-home"><Wordmark light={cinema} /></Link>
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label={t('Main navigation', 'முதன்மை வழிசெலுத்தல்')}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} data-testid={`link-nav-${n.href.slice(1) || 'home'}`} aria-current={isActive(n.href) ? 'page' : undefined}
              className={cn('site-nav-link relative rounded-full px-3 py-2 text-[14.5px] font-semibold transition-colors',
                isActive(n.href) && !cinema ? 'bg-emerald text-ivory' : 'text-emerald hover:bg-secondary')}>
              {t(n.label, n.tamil)}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="site-more inline-flex items-center gap-1 rounded-full px-3 py-2 text-[14.5px] font-semibold text-emerald outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring" data-testid="button-nav-more">{t('More', 'மேலும்')} <ChevronDown className="h-4 w-4" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-2xl p-1.5">
              {MORE.map((m) => <DropdownMenuItem key={m.href} asChild className="rounded-xl px-3 py-2.5 text-[14px] font-medium text-emerald"><Link href={m.href} data-testid={`link-more-${m.href.slice(1)}`}>{t(m.label, m.tamil)}</Link></DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {me && canManageFarms(me.roles) && <Link href="/manage/farms" className="hidden items-center gap-1.5 rounded-full border-2 border-harvest bg-card px-4 py-2 text-sm font-semibold text-emerald shadow-sm md:inline-flex" data-testid="link-manage-farms"><Tractor className="h-4 w-4 text-harvest" />{t('Manage farms', 'தோட்ட நிர்வாகம்')}</Link>}
          {me ? (
            <Link href="/portal" className="site-account hidden items-center gap-1.5 rounded-full bg-emerald px-5 py-2.5 text-sm font-semibold text-ivory sm:inline-flex" data-testid="link-portal">{t('My portal', 'என் கணக்கு')} <ArrowUpRight className="h-4 w-4" /></Link>
          ) : (
            <Link href="/sign-in" className="site-account hidden items-center gap-1.5 rounded-full bg-emerald px-5 py-2.5 text-sm font-semibold text-ivory transition-transform hover:-translate-y-0.5 sm:inline-flex" data-testid="link-sign-in">
              {t('Sign in', 'உள்நுழைக')} <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
          <button type="button" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-2 text-sm font-semibold text-emerald shadow-sm xl:hidden" onClick={() => setOpen((v) => !v)} id="site-menu-toggle" aria-controls={open ? 'site-mobile-menu' : undefined} aria-expanded={open} aria-label={t('Menu', 'பட்டி')} data-testid="button-menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}<span className="hidden sm:inline">{t('Menu', 'பட்டி')}</span>
          </button>
        </div>
      </div>
      {open && (
          <nav
            className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-border bg-background px-5 pb-8 pt-4 shadow-xl xl:hidden" id="site-mobile-menu" aria-label={t('Mobile navigation', 'கைப்பேசி வழிசெலுத்தல்')}>
            <div className="grid grid-cols-2 gap-2">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} data-testid={`link-mobile-${n.href.slice(1) || 'home'}`} className={cn('rounded-2xl border px-4 py-4 font-display text-xl', isActive(n.href) ? 'border-emerald bg-emerald text-ivory' : 'border-border bg-card text-emerald')} onClick={() => setOpen(false)}>{t(n.label, n.tamil)}</Link>
              ))}
            </div>
            <p className="eyebrow mt-6 text-muted-foreground">{t('More', 'மேலும்')}</p>
            <div className="mt-2 grid grid-cols-2 gap-x-4">
              {MORE.map((n) => <Link key={n.href} href={n.href} className="border-b border-border/60 py-3 text-[15px] font-medium text-emerald" onClick={() => setOpen(false)}>{t(n.label, n.tamil)}</Link>)}
            </div>
            {me && <Link href="/portal" className="mt-5 block rounded-full bg-emerald py-3 text-center font-semibold text-ivory">{t('My portal', 'என் கணக்கு')}</Link>}
            {me && canManageFarms(me.roles) && <Link href="/manage/farms" className="mt-5 block rounded-full border border-emerald py-3 text-center font-semibold text-emerald" data-testid="link-mobile-manage">{t('Manage farms', 'தோட்ட நிர்வாகம்')}</Link>}
            {!me && <Link href="/sign-in" className="mt-5 block rounded-full bg-emerald py-3 text-center font-semibold text-ivory">{t('Sign in with mobile', 'கைப்பேசி எண்ணுடன் உள்நுழைக')}</Link>}
          </nav>
      )}
    </header>
  );
}

function Footer({ compact }: { compact: boolean }) {
  const cols = [
    { title: 'Adopt', links: [['/adopt', 'Catalogue'], ['/how-it-works', 'How it works'], ['/tree-passport', 'Tree Passport'], ['/nourish', 'Nourish (optional)']] },
    { title: 'Trust', links: [['/farms', 'Farms'], ['/transparency', 'Transparency Centre'], ['/learn', 'Learn agriculture'], ['/faq', 'Questions'], ['/manage/farms', 'Farm owner sign-in']] },
    { title: 'Gifting', links: [['/gift', 'Harvest gifts'], ['/gift-orders', 'My gift orders'], ['/redeem', 'Redeem a gift'], ['/verify', 'Verify a certificate'], ['/corporate-gifting', 'Corporate gifting']] },
    { title: 'Policies', links: [['/privacy', 'Privacy notice'], ['/terms', 'Terms']] },
  ];
  return (
    <footer className="ring-lines relative overflow-hidden bg-emerald text-ivory">
      <div className="mx-auto max-w-7xl px-5 pb-10 md:px-8">
        {!compact && <div className="pt-16"><p className="font-display text-4xl font-light leading-tight md:text-6xl">
          Your Tree. <em className="text-harvest">Your Harvest.</em><br />Your Happiness.
        </p>
        <p className="mt-5 max-w-xl text-ivory/70">Reimagining Agriculture. Reconnecting People with Nature. Beginning in the Madurai–Dindigul belt of Tamil Nadu.</p></div>}
        <div className="mt-14 grid grid-cols-2 gap-8 border-t border-ivory/15 pt-10 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1"><Wordmark light /></div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="eyebrow text-ivory/50">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="text-sm text-ivory/85 transition-colors hover:text-harvest">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/55 md:flex-row">
          <span>One tree. A closer connection to your harvest. <Link href="/contact" className="underline underline-offset-4 hover:text-harvest">Talk to our team</Link><span className="mx-2">·</span><Link href="/manage/farms" className="underline underline-offset-4 hover:text-harvest" data-testid="link-footer-manage">Farm management</Link></span>
          <span>Harvest benefits, fulfilment and costs follow your selected scheme. Yields vary with the season.</span>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const firstRoute = useRef(true);
  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const restore = firstRoute.current && location === '/' &&
      (window.location.hash || navigation?.type === 'reload' || navigation?.type === 'back_forward');
    firstRoute.current = false;
    if (!restore) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location]);
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-ivory focus:p-3 focus:text-emerald" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      <Footer compact={location === '/'} />
    </div>
  );
}
