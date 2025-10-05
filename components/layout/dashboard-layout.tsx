'use client';

import { useState } from 'react';
import Sidebar from './sidebar';
import Header from './header';
import DashboardOverview from '@/components/dashboard/dashboard-overview';
import CampaignsTable from '@/components/dashboard/campaigns-table';
import ReportsPage from '@/components/dashboard/reports-page';
import ReportsAdvancedPage from '@/components/dashboard/reports-advanced-page';
import AdminPanel from '@/components/dashboard/admin-panel';
import UserProfile from '@/components/dashboard/user-profile';
import TeamsPage from '@/components/dashboard/teams-page';
import UsersPage from '@/components/dashboard/users-page';
import TicketsPage from '@/components/dashboard/tickets-page';
import CreativePage from '@/components/dashboard/creative-page';
import EncurtadorPage from '@/components/dashboard/encurtador-page';
import ElevenlabsPage from '@/components/dashboard/elevenlabs-page';
import FinanceiroPage from '@/components/dashboard/financeiro-page';
import ResumoOperacaoPage from '@/components/dashboard/resumo-operacao-page';
import ResumoInvestimentosPage from '@/components/dashboard/resumo-investimentos-page';
import GestoresPage from '@/components/dashboard/gestores-page';
import PluginsPage from '@/components/dashboard/plugins-page';
import SitesPage from '@/components/dashboard/sites-page';
import { useAuth } from '@/lib/auth-context';
import CompliancePage from '@/components/dashboard/compliance-page';
import UserRegister from '@/app/register/page';

export type DashboardPage =
  | 'overview'
  | 'teams'
  | 'usuarios'
  | 'reports'
  | 'tickets'
  | 'creative'
  | 'encurtador'
  | 'elevenlabs'
  | 'monitor'
  | 'financeiro'
  | 'resumo-operacao'
  | 'resumo-investimentos'
  | 'gestores'
  | 'plugins'
  | 'sites'
  | 'compliance'
  | 'campaigns'
  | 'reports-legacy'
  | 'admin'
  | 'profile'
  | 'register-user';

export default function DashboardLayout() {
  const [currentPage, setCurrentPage] = useState<DashboardPage>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':
        return <DashboardOverview />;
      case 'teams':
        return <TeamsPage />;
      case 'usuarios':
        return <UsersPage />;
      case 'register-user':
        return <UserRegister />;
      case 'reports':
        return <ReportsAdvancedPage />;
      case 'tickets':
        return <TicketsPage />;
      case 'creative':
        return <CreativePage />;
      case 'encurtador':
        return <EncurtadorPage />;
      case 'elevenlabs':
        return <ElevenlabsPage />;
      case 'monitor':
        return (
          <PlaceholderPage
            title="Monitor"
            description="Monitoramento de sistemas"
          />
        );
      case 'financeiro':
        return <FinanceiroPage />;
      case 'resumo-operacao':
        return <ResumoOperacaoPage />;
      case 'resumo-investimentos':
        return <ResumoInvestimentosPage />;
      case 'gestores':
        return <GestoresPage />;
      case 'plugins':
        return <PluginsPage />;
      case 'sites':
        return <SitesPage />;
      case 'compliance':
        return <CompliancePage />;
      case 'campaigns':
        return <CampaignsTable />;
      case 'reports-legacy':
        return <ReportsPage />;
      case 'admin':
        return user?.role === 'admin' ? (
          <AdminPanel />
        ) : (
          <div>Acesso negado</div>
        );
      case 'profile':
        return <UserProfile />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileMenuOpen={mobileMenuOpen}
        onMobileMenuClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'md:ml-[70px]' : 'md:ml-[280px]'
        }`}
      >
        <Header
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          sidebarCollapsed={sidebarCollapsed}
          onNavigateToProfile={() => setCurrentPage('profile')}
        />

        <main className="flex-1 p-6 overflow-auto">{renderPage()}</main>
      </div>
    </div>
  );
}

// Placeholder component for new pages
function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="flex items-center justify-center h-96 border-2 border-dashed border-muted-foreground/25 rounded-lg">
        <div className="text-center">
          <h3 className="text-lg font-medium text-muted-foreground mb-2">
            Página em Desenvolvimento
          </h3>
          <p className="text-sm text-muted-foreground">
            Esta funcionalidade será implementada em breve.
          </p>
        </div>
      </div>
    </div>
  );
}
