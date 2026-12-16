import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layout/AppLayout';
import EmployeesPage from './pages/EmployeesPage';
import AssetsListPage from './pages/AssetsListPage';
import AssetCreatePage from './pages/AssetCreatePage';
import AssetDetailPage from './pages/AssetDetailPage';
import SubscriptionsListPage from './pages/SubscriptionsListPage';
import SubscriptionCreatePage from './pages/SubscriptionCreatePage';
import SubscriptionDetailPage from './pages/SubscriptionDetailPage';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            path="/"
            element={
              <PlaceholderPage
                title="Dashboard"
                note="Dashboard will be added after assets and subscriptions."
              />
            }
          />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/assets" element={<AssetsListPage />} />
          <Route path="/assets/new" element={<AssetCreatePage />} />
          <Route path="/assets/:id" element={<AssetDetailPage />} />
          <Route path="/subscriptions" element={<SubscriptionsListPage />} />
          <Route path="/subscriptions/new" element={<SubscriptionCreatePage />} />
          <Route path="/subscriptions/:id" element={<SubscriptionDetailPage />} />
          <Route path="*" element={<Navigate to="/employees" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
