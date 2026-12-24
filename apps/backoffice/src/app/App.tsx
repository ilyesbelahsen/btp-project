import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { authService } from '../features/auth/auth.service';
import { LoginPage } from '../features/auth/components/LoginPage';
import { CompanyDetailPage } from '../features/companies/components/CompanyDetailPage';
import { CompanyListPage } from '../features/companies/components/CompanyListPage';
import { CreateCompanyPage } from '../features/companies/components/CreateCompanyPage';
import { DashboardPage } from '../features/dashboard/components/DashboardPage';
import { PlanCatalogPage } from '../features/plans/components/PlanCatalogPage';
import { AdminLayout } from './AdminLayout';
import { FullScreenState } from '../components/FullScreenState';

function ProtectedLayout() {
  const session = useQuery({
    queryKey: ['platform-admin', 'session'],
    queryFn: authService.currentAdmin,
    retry: false,
  });

  if (session.isPending) {
    return <FullScreenState message="Vérification de la session…" />;
  }
  if (session.isError) {
    return <Navigate to="/login" replace />;
  }
  return (
    <AdminLayout admin={session.data}>
      <Outlet />
    </AdminLayout>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="/companies" element={<CompanyListPage />} />
        <Route path="/companies/new" element={<CreateCompanyPage />} />
        <Route path="/companies/:companyId" element={<CompanyDetailPage />} />
        <Route path="/plans" element={<PlanCatalogPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
