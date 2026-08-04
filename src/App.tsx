import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { HomePage } from './pages/HomePage'
import { ProductPage } from './pages/ProductPage'
import { PricingPage } from './pages/PricingPage'
import { CaseStudyPage } from './pages/CaseStudyPage'
import { CollateralPage } from './pages/CollateralPage'
import { AppShell } from './app/AppShell'
import { DashboardPage } from './app/screens/DashboardPage'
import { ExpensesPage } from './app/screens/ExpensesPage'
import { AiUsagePage } from './app/screens/AiUsagePage'
import { SubscriptionsPage } from './app/screens/SubscriptionsPage'
import { AutomationsPage } from './app/screens/AutomationsPage'
import { RecommendationPage } from './app/screens/RecommendationPage'
import { ForecastPage } from './app/screens/ForecastPage'
import { AssistantPage } from './app/screens/AssistantPage'
import { OnboardingPage } from './app/screens/OnboardingPage'
import { StatesPage } from './app/screens/StatesPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="product" element={<ProductPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="case-study/mirotech" element={<CaseStudyPage />} />
        <Route path="collateral" element={<CollateralPage />} />
      </Route>
      <Route path="app" element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="ai-usage" element={<AiUsagePage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="automations" element={<AutomationsPage />} />
        <Route path="recommendations/:id" element={<RecommendationPage />} />
        <Route path="forecast" element={<ForecastPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="states" element={<StatesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
