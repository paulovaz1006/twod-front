'use client';

import { useEffect, useState } from 'react';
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
import GenerateTextPage from '@/components/dashboard/generate-text-page';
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
import MetaPage from '../dashboard/meta-page';
import DashboardInvestidorPage from '../dashboard/investor/dashboard-investidor-page';
import InvestorWithdrawPage from '../dashboard/investor/investor-withdraw-page';
import InvestorExtractPage from '../dashboard/investor/investor-extract-page';
import InvestorNetworkPage from '../dashboard/investor/investor-network-page';
import InvestorManagerWithdrawPage from '../dashboard/investor/investor-manager-withdraw';

export type DashboardPage =
  | 'dashboard'
  | 'dashboard_investor'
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
  | 'register-user'
  | 'network_teams'
  | 'network_users'
  | 'network_register_user'
  | 'tools_creative'
  | 'tools_creative_generate_text'
  | 'tools_shorter'
  | 'tools_elevenlabs'
  | 'tools_monitor'
  | 'finances_finance'
  | 'finances_operation_resume'
  | 'finances_investment_resume'
  | 'finances_extract'
  | 'finances_withdraw'
  | 'manager'
  | 'projects_plugins'
  | 'projects_sites'
  | 'investor_network'
  | 'investor_withdraw'
  | 'meta'
  | 'features';

export default function DashboardLayout() {
  const [currentPage, setCurrentPage] = useState<DashboardPage>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  // Lista de páginas válidas para validar hash
  const validPages: DashboardPage[] = [
    'dashboard',
    'dashboard_investor',
    'teams',
    'usuarios',
    'reports',
    'tickets',
    'creative',
    'encurtador',
    'elevenlabs',
    'monitor',
    'financeiro',
    'resumo-operacao',
    'resumo-investimentos',
    'gestores',
    'plugins',
    'sites',
    'compliance',
    'campaigns',
    'reports-legacy',
    'admin',
    'profile',
    'register-user',
    'network_teams',
    'network_users',
    'network_register_user',
    'tools_creative',
    'tools_creative_generate_text',
    'tools_shorter',
    'tools_elevenlabs',
    'tools_monitor',
    'finances_finance',
    'finances_operation_resume',
    'finances_investment_resume',
    'finances_extract',
    'finances_withdraw',
    'manager',
    'projects_plugins',
    'projects_sites',
    'investor_network',
    'investor_withdraw',
    'meta',
    'features',
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'dashboard_investor':
        return <DashboardInvestidorPage />;
      case 'network_teams':
        return <TeamsPage />;
      case 'network_users':
        return <UsersPage />;
      case 'network_register_user':
        return <UserRegister />;
      case 'investor_network':
        return <InvestorNetworkPage />;
      case 'investor_withdraw':
        return <InvestorManagerWithdrawPage />;
      case 'campaigns':
        return <ReportsAdvancedPage />;
      case 'tickets':
        return <TicketsPage />;
      case 'tools_creative':
        return <CreativePage />;
      case 'tools_creative_generate_text':
        return <GenerateTextPage />;
      case 'tools_shorter':
        return <EncurtadorPage />;
      case 'tools_elevenlabs':
        return <ElevenlabsPage />;
      case 'tools_monitor':
        return (
          <PlaceholderPage
            title="Monitor"
            description="Monitoramento de sistemas"
          />
        );
      case 'finances_finance':
        return <FinanceiroPage />;
      case 'finances_operation_resume':
        return <ResumoOperacaoPage />;
      case 'finances_investment_resume':
        return <ResumoInvestimentosPage />;
      case 'finances_withdraw':
        return <InvestorWithdrawPage />;
      case 'finances_extract':
        return <InvestorExtractPage />;
      case 'manager':
        return <GestoresPage />;
      case 'projects_plugins':
        return <PluginsPage />;
      case 'projects_sites':
        return <SitesPage />;
      case 'compliance':
        return <CompliancePage />;
      case 'campaigns':
        return <CampaignsTable />;
      case 'reports':
        return <ReportsPage />;
      case 'admin':
        return <AdminPanel />;
      case 'features':
        return <AdminPanel />;
      case 'profile':
        return <UserProfile />;
      case 'meta':
        return <MetaPage />;
      default:
        return <UserProfile />;
    }
  };

  useEffect(() => {
    // Tentar restaurar a página a partir do hash da URL
    const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : '';
    console.log('Restaurando página do hash:', hash);
    if (hash && validPages.includes(hash as DashboardPage)) {
      setCurrentPage(hash as DashboardPage);
      return;
    }

    // Fallback: lógica atual baseada no perfil
    const userInfo = JSON.parse(localStorage.getItem('user') || '{}');
    const profileName = userInfo['profile']['profile']['name'] || null;

    if (profileName === 'investor') {
      setCurrentPage('dashboard_investor');
    }
  }, []);

  // Sincronizar currentPage com o hash da URL para manter ao recarregar
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const currentHash = window.location.hash.slice(1);
    if (currentHash !== currentPage) {
      // Atualiza sem disparar navegação
      window.history.replaceState(null, '', `#${currentPage}`);
    }
  }, [currentPage]);

  // Atualizar currentPage quando o usuário usa back/forward do navegador
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash && validPages.includes(hash as DashboardPage)) {
        setCurrentPage(hash as DashboardPage);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar
        currentPage={currentPage}
        onPageChange={(page: DashboardPage) => {
          setCurrentPage(page);
        }}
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

        <main className="flex-1 p-6 overflow-auto max-w-full">
          {renderPage()}
        </main>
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
