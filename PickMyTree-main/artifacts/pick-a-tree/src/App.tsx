import { lazy, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, useLocation, Router as WouterRouter, Link, Redirect } from 'wouter';
import { Lock } from 'lucide-react';
import { getGetMeQueryKey, useGetMe } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SiteLanguageProvider } from '@/components/cinema/language';
import { SiteShell } from '@/components/site/site-shell';
import { Skeleton } from '@/components/ui/skeleton';
import HomePage from '@/pages/home';
import { basePath, errorStatus } from '@/lib/brand';

const NotFound = lazy(() => import('@/pages/not-found'));
const AdoptPage = lazy(() => import('@/pages/adopt').then((module) => ({ default: module.AdoptPage })));
const TreeDetailPage = lazy(() => import('@/pages/adopt').then((module) => ({ default: module.TreeDetailPage })));
const ArticlePage = lazy(() => import('@/pages/info').then((module) => ({ default: module.ArticlePage })));
const ContactPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.ContactPage })));
const CorporatePage = lazy(() => import('@/pages/info').then((module) => ({ default: module.CorporatePage })));
const FaqPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.FaqPage })));
const FarmsPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.FarmsPage })));
const HowItWorksPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.HowItWorksPage })));
const LearnPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.LearnPage })));
const LegalPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.LegalPage })));
const NourishPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.NourishPage })));
const PassportPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.PassportPage })));
const TransparencyPage = lazy(() => import('@/pages/info').then((module) => ({ default: module.TransparencyPage })));
const SignInPage = lazy(() => import('@/pages/sign-in'));
const PortalPage = lazy(() => import('@/pages/portal'));
const WorkspacePage = lazy(() => import('@/pages/workspace'));
const ManageFarmDetailPage = lazy(() => import('@/pages/manage').then((module) => ({ default: module.ManageFarmDetailPage })));
const ManageFarmsPage = lazy(() => import('@/pages/manage').then((module) => ({ default: module.ManageFarmsPage })));
const SchemesPage = lazy(() => import('@/pages/schemes').then((module) => ({ default: module.SchemesPage })));
const SchemeEditorPage = lazy(() => import('@/pages/schemes').then((module) => ({ default: module.SchemeEditorPage })));
const SchemeCheckoutPreviewPage = lazy(() => import('@/pages/schemes').then((module) => ({ default: module.SchemeCheckoutPreviewPage })));
const AdoptionReadinessPage = lazy(() => import('@/pages/readiness'));
const AdoptionOrderPage = lazy(() => import('@/pages/checkout').then((module) => ({ default: module.AdoptionOrderPage })));
const CheckoutPage = lazy(() => import('@/pages/checkout').then((module) => ({ default: module.CheckoutPage })));
const AccessPage = lazy(() => import('@/pages/access'));
const PrivatePassportPage = lazy(() => import('@/pages/private-passport'));
const ReportsPage = lazy(() => import('@/pages/reports'));
const GiftCataloguePage = lazy(() => import('@/pages/gift').then((module) => ({ default: module.GiftCataloguePage })));
const GiftOrderPage = lazy(() => import('@/pages/gift').then((module) => ({ default: module.GiftOrderPage })));
const GiftOrdersPage = lazy(() => import('@/pages/gift').then((module) => ({ default: module.GiftOrdersPage })));
const RedeemPage = lazy(() => import('@/pages/redeem').then((module) => ({ default: module.RedeemPage })));
const VerifyPage = lazy(() => import('@/pages/redeem').then((module) => ({ default: module.VerifyPage })));
const ManageGiftsPage = lazy(() => import('@/pages/manage-gifts'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: (n, err) => errorStatus(err) !== 401 && errorStatus(err) !== 403 && errorStatus(err) !== 404 && n < 2, staleTime: 30_000 } },
});

function RequireSession({ children }: { children: ReactNode }) {
  const { data, isLoading, error } = useGetMe({ query: { retry: false, queryKey: getGetMeQueryKey() } });
  if (isLoading) return <div className="mx-auto max-w-4xl space-y-4 p-10"><Skeleton className="h-12 w-1/2" /><Skeleton className="h-64" /></div>;
  if (!data) {
    return (
      <div className="topo-bg flex min-h-[100dvh] items-center justify-center px-5">
        <div className="max-w-md text-center">
          <Lock className="mx-auto h-10 w-10 text-leaf" strokeWidth={1.25} />
          <h1 className="mt-5 text-4xl font-light text-emerald">Verified sign-in required.</h1>
          <p className="mt-3 text-muted-foreground">{errorStatus(error) === 401 || !error ? 'Sign in with your mobile number and the one-time code sent by SMS to open your private portal.' : 'We could not confirm your session right now.'}</p>
          <div className="mt-7 flex justify-center gap-3">
            <Link href={`/sign-in?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`} className="rounded-full bg-emerald px-6 py-3 font-semibold text-ivory" data-testid="link-gate-signin">Sign in with mobile</Link>
            <Link href="/" className="rounded-full border border-emerald px-6 py-3 font-semibold text-emerald" data-testid="link-gate-home">Home</Link>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function Public({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Suspense fallback={<div className="mx-auto w-full max-w-7xl px-5 py-8" aria-busy="true"><Skeleton className="h-[60vh]" /></div>}>
      <Switch>
        <Route path="/"><Public><HomePage /></Public></Route>
        <Route path="/adopt"><Public><AdoptPage /></Public></Route>
        <Route path="/adopt/:id"><Public><TreeDetailPage /></Public></Route>
        <Route path="/how-it-works"><Public><HowItWorksPage /></Public></Route>
        <Route path="/farms"><Public><FarmsPage /></Public></Route>
        <Route path="/tree-passport"><Public><PassportPage /></Public></Route>
        <Route path="/transparency"><Public><TransparencyPage /></Public></Route>
        <Route path="/learn"><Public><LearnPage /></Public></Route>
        <Route path="/learn/:id"><Public><ArticlePage /></Public></Route>
        <Route path="/nourish"><Public><NourishPage /></Public></Route>
        <Route path="/gift"><Public><GiftCataloguePage /></Public></Route>
        <Route path="/gift-orders"><Public><RequireSession><GiftOrdersPage /></RequireSession></Public></Route>
        <Route path="/gift-orders/:id"><Public><RequireSession><GiftOrderPage /></RequireSession></Public></Route>
        <Route path="/redeem"><Public><RedeemPage /></Public></Route>
        <Route path="/verify"><Public><VerifyPage /></Public></Route>
        <Route path="/corporate-gifting"><Public><CorporatePage /></Public></Route>
        <Route path="/faq"><Public><FaqPage /></Public></Route>
        <Route path="/contact"><Public><ContactPage /></Public></Route>
        <Route path="/privacy"><Public><LegalPage kind="privacy" /></Public></Route>
        <Route path="/terms"><Public><LegalPage kind="terms" /></Public></Route>
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignInPage} />
        <Route path="/portal"><RequireSession><PortalPage /></RequireSession></Route>
        <Route path="/portal/trees/:id"><RequireSession><PrivatePassportPage /></RequireSession></Route>
        <Route path="/portal/:section"><RequireSession><PortalPage /></RequireSession></Route>
        <Route path="/workspace"><RequireSession><WorkspacePage /></RequireSession></Route>
        <Route path="/workspace/tickets"><RequireSession><Redirect to="/workspace/support" /></RequireSession></Route>
        <Route path="/workspace/schemes"><RequireSession><Redirect to="/manage/schemes" /></RequireSession></Route>
        <Route path="/workspace/:module"><RequireSession><WorkspacePage /></RequireSession></Route>
        <Route path="/manage"><RequireSession><ManageFarmsPage /></RequireSession></Route>
        <Route path="/manage/farms"><RequireSession><ManageFarmsPage /></RequireSession></Route>
        <Route path="/manage/farms/:id"><RequireSession><ManageFarmDetailPage /></RequireSession></Route>
        <Route path="/manage/adoption-readiness"><RequireSession><AdoptionReadinessPage /></RequireSession></Route>
        <Route path="/manage/access"><RequireSession><AccessPage /></RequireSession></Route>
        <Route path="/manage/gifts"><RequireSession><ManageGiftsPage /></RequireSession></Route>
        <Route path="/manage/reports"><RequireSession><ReportsPage /></RequireSession></Route>
        <Route path="/checkout/:treeId"><Public><CheckoutPage /></Public></Route>
        <Route path="/adoption-orders/:id"><Public><RequireSession><AdoptionOrderPage /></RequireSession></Public></Route>
        <Route path="/payment-tests/:id"><Public><RequireSession><AdoptionOrderPage testOnly /></RequireSession></Public></Route>
        <Route path="/manage/schemes"><RequireSession><SchemesPage /></RequireSession></Route>
        <Route path="/manage/schemes/:id/checkout-preview"><RequireSession><SchemeCheckoutPreviewPage /></RequireSession></Route>
        <Route path="/manage/schemes/:id"><RequireSession><SchemeEditorPage /></RequireSession></Route>
        <Route><Public><NotFound /></Public></Route>
      </Switch>
      </Suspense>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <SiteLanguageProvider><Router /></SiteLanguageProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
