import { lazy, Suspense, type ComponentType } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { ProviderProtectedRoute } from '@/components/shared/ProviderProtectedRoute';
import { ScrollToTop } from '@/components/shared/ScrollToTop';
import { FullPageLoader } from '@/components/shared/States';
import { ConsumerLayout } from '@/layouts/ConsumerLayout';
import { LandingPage } from '@/pages/LandingPage';

/** Lazy-load a named export so each screen ships as its own chunk. */
function lazyNamed<T extends Record<string, ComponentType>>(loader: () => Promise<T>, name: keyof T) {
  return lazy(() => loader().then((module) => ({ default: module[name] })));
}

const LanguageSelectPage = lazyNamed(() => import('@/pages/consumer/LanguageSelectPage'), 'LanguageSelectPage');
const OnboardingPage = lazyNamed(() => import('@/pages/consumer/OnboardingPage'), 'OnboardingPage');
const GuidedJourneyPage = lazyNamed(() => import('@/pages/consumer/GuidedJourneyPage'), 'GuidedJourneyPage');
const SubsidyPage = lazyNamed(() => import('@/pages/consumer/SubsidyPage'), 'SubsidyPage');
const FinancingPage = lazyNamed(() => import('@/pages/consumer/FinancingPage'), 'FinancingPage');
const VendorsPage = lazyNamed(() => import('@/pages/consumer/VendorsPage'), 'VendorsPage');
const ApplicationSuccessPage = lazyNamed(() => import('@/pages/consumer/ApplicationSuccessPage'), 'ApplicationSuccessPage');
const TrackApplicationPage = lazyNamed(() => import('@/pages/consumer/TrackApplicationPage'), 'TrackApplicationPage');
const ConsumerDashboardPage = lazyNamed(() => import('@/pages/consumer/ConsumerDashboardPage'), 'ConsumerDashboardPage');
const CarbonWalletPage = lazyNamed(() => import('@/pages/consumer/CarbonWalletPage'), 'CarbonWalletPage');
const GroupBuyingPage = lazyNamed(() => import('@/pages/consumer/GroupBuyingPage'), 'GroupBuyingPage');
const LoginPage = lazyNamed(() => import('@/pages/auth/LoginPage'), 'LoginPage');

const AdminLayout = lazyNamed(() => import('@/layouts/AdminLayout'), 'AdminLayout');
const AdminLoginPage = lazyNamed(() => import('@/pages/admin/AdminLoginPage'), 'AdminLoginPage');
const DashboardPage = lazyNamed(() => import('@/pages/admin/DashboardPage'), 'DashboardPage');
const LeadsPage = lazyNamed(() => import('@/pages/admin/LeadsPage'), 'LeadsPage');
const ApplicationsPage = lazyNamed(() => import('@/pages/admin/ApplicationsPage'), 'ApplicationsPage');
const ApplicationDetailPage = lazyNamed(() => import('@/pages/admin/ApplicationDetailPage'), 'ApplicationDetailPage');
const VendorsAdminPage = lazyNamed(() => import('@/pages/admin/VendorsAdminPage'), 'VendorsAdminPage');
const AnalyticsPage = lazyNamed(() => import('@/pages/admin/AnalyticsPage'), 'AnalyticsPage');
const MoneyFlowPage = lazyNamed(() => import('@/pages/admin/MoneyFlowPage'), 'MoneyFlowPage');
const SettingsPage = lazyNamed(() => import('@/pages/admin/SettingsPage'), 'SettingsPage');
const ProviderLandingPage = lazyNamed(() => import('@/pages/provider/ProviderLandingPage'), 'ProviderLandingPage');
const ProviderLoginPage = lazyNamed(() => import('@/pages/provider/ProviderLoginPage'), 'ProviderLoginPage');
const ProviderRegisterPage = lazyNamed(() => import('@/pages/provider/ProviderRegisterPage'), 'ProviderRegisterPage');
const ProviderLayout = lazyNamed(() => import('@/layouts/ProviderLayout'), 'ProviderLayout');
const ProviderApplicationPage = lazyNamed(() => import('@/pages/provider/ProviderApplicationPage'), 'ProviderApplicationPage');
const ProviderStatusPage = lazyNamed(() => import('@/pages/provider/ProviderStatusPage'), 'ProviderStatusPage');
const ProviderDashboardPage = lazyNamed(() => import('@/pages/provider/ProviderDashboardPage'), 'ProviderDashboardPage');
const ProviderApplicationsPage = lazyNamed(() => import('@/pages/admin/ProviderApplicationsPage'), 'ProviderApplicationsPage');
const ProviderApplicationReviewPage = lazyNamed(() => import('@/pages/admin/ProviderApplicationReviewPage'), 'ProviderApplicationReviewPage');
const InstallationTrackerPage = lazyNamed(() => import('@/pages/consumer/InstallationTrackerPage'), 'InstallationTrackerPage');
const QuoteComparePage = lazyNamed(() => import('@/pages/consumer/QuoteComparePage'), 'QuoteComparePage');
const MaintenanceCalendarPage = lazyNamed(() => import('@/pages/consumer/MaintenanceCalendarPage'), 'MaintenanceCalendarPage');
const DocumentVaultPage = lazyNamed(() => import('@/pages/consumer/DocumentVaultPage'), 'DocumentVaultPage');
const ReferralPage = lazyNamed(() => import('@/pages/consumer/ReferralPage'), 'ReferralPage');
const BillPatternPage = lazyNamed(() => import('@/pages/consumer/BillPatternPage'), 'BillPatternPage');
const EVCalculatorPage = lazyNamed(() => import('@/pages/consumer/EVCalculatorPage'), 'EVCalculatorPage');
const UsageOptimizerPage = lazyNamed(() => import('@/pages/consumer/UsageOptimizerPage'), 'UsageOptimizerPage');
const CommunityWallPage = lazyNamed(() => import('@/pages/consumer/CommunityWallPage'), 'CommunityWallPage');
const SchemeAggregatorPage = lazyNamed(() => import('@/pages/consumer/SchemeAggregatorPage'), 'SchemeAggregatorPage');
const AnnualReportPage = lazyNamed(() => import('@/pages/consumer/AnnualReportPage'), 'AnnualReportPage');
const SocietyDashboardPage = lazyNamed(() => import('@/pages/consumer/SocietyDashboardPage'), 'SocietyDashboardPage');
const NotFoundPage = lazyNamed(() => import('@/pages/NotFoundPage'), 'NotFoundPage');

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/provider" element={<ProviderLandingPage />} />
          <Route path="/provider/login" element={<ProviderLoginPage />} />
          <Route path="/provider/register" element={<ProviderRegisterPage />} />
          <Route element={<ProviderProtectedRoute />}>
            <Route element={<ProviderLayout />}>
              <Route path="/provider/application" element={<ProviderApplicationPage />} />
              <Route path="/provider/status" element={<ProviderStatusPage />} />
              <Route path="/provider/dashboard" element={<ProviderDashboardPage />} />
            </Route>
          </Route>

          <Route path="/consumer" element={<ConsumerLayout />}>
            <Route index element={<LanguageSelectPage />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="audit" element={<GuidedJourneyPage />} />
            <Route path="subsidy" element={<SubsidyPage />} />
            <Route path="financing" element={<FinancingPage />} />
            <Route path="vendors" element={<VendorsPage />} />
            <Route path="application-success" element={<ApplicationSuccessPage />} />
            <Route path="track" element={<TrackApplicationPage />} />
            <Route path="dashboard" element={<ConsumerDashboardPage />} />
            <Route path="carbon" element={<CarbonWalletPage />} />
            <Route path="group" element={<GroupBuyingPage />} />
            <Route path="tracker" element={<InstallationTrackerPage />} />
            <Route path="quotes" element={<QuoteComparePage />} />
            <Route path="maintenance" element={<MaintenanceCalendarPage />} />
            <Route path="vault" element={<DocumentVaultPage />} />
            <Route path="referral" element={<ReferralPage />} />
            <Route path="bills" element={<BillPatternPage />} />
            <Route path="ev-calculator" element={<EVCalculatorPage />} />
            <Route path="optimizer" element={<UsageOptimizerPage />} />
            <Route path="community" element={<CommunityWallPage />} />
            <Route path="schemes" element={<SchemeAggregatorPage />} />
            <Route path="report" element={<AnnualReportPage />} />
            <Route path="society" element={<SocietyDashboardPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="leads" element={<LeadsPage />} />
              <Route path="applications" element={<ApplicationsPage />} />
              <Route path="applications/:id" element={<ApplicationDetailPage />} />
              <Route path="vendors" element={<VendorsAdminPage />} />
              <Route path="providers/applications" element={<ProviderApplicationsPage />} />
              <Route path="providers/applications/:id" element={<ProviderApplicationReviewPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="money-flow" element={<MoneyFlowPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
