'use client';

import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { apiService } from '@/lib/api';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  BarChart3,
  Home,
  Table,
  Settings,
  Users,
  Shield,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Network,
  UserCheck,
  Ticket,
  Wrench,
  Palette,
  Link,
  Mic,
  Monitor,
  DollarSign,
  PieChart,
  TrendingUp,
  Crown,
  FolderOpen,
  Puzzle,
  Globe,
  FileText,
} from 'lucide-react';
import { DashboardPage } from './dashboard-layout';
import { useEffect, useState } from 'react';
import { usePermissions } from '@/hooks/user-permissions';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

interface SidebarProps {
  currentPage: DashboardPage;
  onPageChange: (page: DashboardPage) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  children?: MenuItem[];
  order: number;
  comingSoon?: boolean;
}

export default function Sidebar({
  currentPage,
  onPageChange,
  collapsed,
  onToggleCollapse,
  mobileMenuOpen,
  onMobileMenuClose,
}: SidebarProps) {
  const { user } = useAuth();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [menuPanel, setMenuPanel] = useState<MenuItem[]>([]);
  const [featureFlags, setFeatureFlags] = useState({});

  const toggleExpanded = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const mainMenuItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, order: 1 },
    {
      id: 'dashboard_investor',
      label: 'Dashboard investidor',
      icon: Home,
      order: 1,
    },
    { id: 'meta', label: 'Meta', icon: Home, order: 12 },
    {
      id: 'network',
      label: 'Network',
      icon: Network,
      order: 2,
      children: [
        { id: 'network_teams', label: 'Teams', icon: Users, order: 1 },
        { id: 'network_users', label: 'Usuários', icon: UserCheck, order: 2 },
        {
          id: 'network_register_user',
          label: 'Cadastrar usuários',
          icon: UserCheck,
          order: 3,
        },
      ],
    },
    { id: 'tickets', label: 'Tickets', icon: Ticket, order: 4 },
    {
      id: 'tools',
      label: 'Tools',
      order: 5,
      icon: Wrench,
      children: [
        {
          id: 'tools_creative',
          label: 'Creative',
          icon: Palette,
          order: 1,
          children: [
            {
              id: 'tools_creative_generate_text',
              label: 'Gerar Textos',
              icon: FileText,
              order: 1,
            },
          ],
        },
        { id: 'tools_shorter', label: 'Encurtador', icon: Link, order: 2 },
        { id: 'tools_elevenlabs', label: 'Elevenlabs', icon: Mic, order: 3 },
        { id: 'tools_monitor', label: 'Monitor', icon: Monitor, order: 4 },
      ],
    },
    {
      id: 'finances',
      label: 'Finanças',
      icon: DollarSign,
      order: 6,
      children: [
        {
          id: 'finances_finance',
          label: 'Financeiro',
          icon: DollarSign,
          order: 1,
        },
        {
          id: 'finances_operation_resume',
          label: 'Resumo da Operação',
          icon: PieChart,
          order: 2,
        },
        {
          id: 'finances_investment_resume',
          label: 'Resumo de Investimentos',
          icon: TrendingUp,
          order: 3,
        },
        {
          id: 'finances_withdraw',
          label: 'Retirada',
          icon: PieChart,
          order: 4,
        },
        { id: 'finances_extract', label: 'Extrato', icon: PieChart, order: 5 },
      ],
    },
    { id: 'manager', label: 'Gestores', icon: Crown, order: 7 },
    {
      id: 'projects',
      label: 'Projetos',
      order: 8,
      icon: FolderOpen,
      children: [
        { id: 'projects_plugins', label: 'Plugins', icon: Puzzle, order: 1 },
        { id: 'projects_sites', label: 'Sites', icon: Globe, order: 2 },
      ],
    },
    {
      id: 'investor',
      label: 'Investidores',
      order: 8,
      icon: FolderOpen,
      children: [
        {
          id: 'investor_network',
          label: 'Cadastrar/Editar',
          icon: Puzzle,
          order: 1,
        },
        { id: 'investor_withdraw', label: 'Retiradas', icon: Globe, order: 2 },
      ],
    },
    { id: 'compliance', order: 9, label: 'Compliance', icon: Shield },
    { id: 'campaigns', order: 3, label: 'Campanhas', icon: Shield },
  ];

  const getFeatureFlag = (id: string) => {
    return featureFlags[id as keyof typeof featureFlags] ?? false;
  };

  const createMenu = () => {
    let mainMenu = new Set<MenuItem>();
    const permissions = JSON.parse(localStorage.getItem('permissions') || '{}');
    const userInfo = JSON.parse(localStorage.getItem('user') || '{}');
    const profileName = userInfo['profile']['profile']['name'] || null;

    // Debug: log permissions to help identify missing permissions
    if (process.env.NODE_ENV === 'development') {
      console.log('Permissions modules:', permissions?.modules);
      console.log(
        'Looking for tools_creative:',
        permissions?.modules?.tools_creative
      );
      console.log(
        'Looking for tools_creative_generate_text:',
        permissions?.modules?.tools_creative_generate_text
      );
    }

    if (permissions?.modules) {
      // First pass: process all menu items and their nested children
      for (let i = 0; i < mainMenuItems.length; i++) {
        const curr = mainMenuItems[i];

        // Check if parent has permission OR if user is admin
        const hasParentPermission = permissions.modules[curr.id];
        const isAdmin = profileName === 'admin';

        if (hasParentPermission || isAdmin) {
          if (curr.children?.length) {
            const newChildren = [];
            for (let j = 0; j < curr.children.length; j++) {
              // Check if child has permission OR if user is admin
              const hasChildPermission =
                permissions.modules[curr.children[j].id];
              const isAdmin = profileName === 'admin';

              if (hasChildPermission || isAdmin) {
                const childrenCurr = { ...curr.children[j] };
                if (profileName != 'admin') {
                  childrenCurr['comingSoon'] = getFeatureFlag(childrenCurr.id);
                }
                // Process nested children (submenus)
                if (childrenCurr.children?.length) {
                  const newNestedChildren = [];
                  for (let k = 0; k < childrenCurr.children.length; k++) {
                    // Check if nested child has permission OR if user is admin
                    const hasPermission =
                      permissions.modules[childrenCurr.children[k].id];
                    const isAdmin = profileName === 'admin';

                    if (hasPermission || isAdmin) {
                      const nestedChild = { ...childrenCurr.children[k] };
                      if (profileName != 'admin') {
                        nestedChild['comingSoon'] = getFeatureFlag(
                          nestedChild.id
                        );
                      }
                      newNestedChildren.push(nestedChild);
                    }
                  }
                  childrenCurr.children =
                    newNestedChildren.length > 0
                      ? newNestedChildren
                      : undefined;
                }
                newChildren.push(childrenCurr);
              }
            }
            // Add parent if it has valid children
            if (newChildren.length > 0) {
              curr.children = newChildren;
              mainMenu.add(curr);
            } else if (permissions.modules[curr.id]) {
              // Add parent even without children if it has permission
              curr.children = undefined;
              mainMenu.add(curr);
            }
          } else {
            // No children, just add if has permission
            if (profileName != 'admin') {
              curr['comingSoon'] = getFeatureFlag(curr.id);
            }
            mainMenu.add(curr);
          }
        }
      }
    }
    if (userInfo.profile.profile.name === 'investor') {
      mainMenu = new Set(
        [...mainMenu].filter(
          (item) =>
            item.id !== 'network' &&
            item.id !== 'tools' &&
            item.id !== 'projects' &&
            item.id !== 'dashboard' &&
            item.id !== 'investor' &&
            item.id !== 'investor_withdraw' &&
            item.id !== 'investor_network'
        )
      );
    }

    if (userInfo['profile']['profile']['name']) {
    }
    const mainMenuSort = [...mainMenu].sort((a, b) => a.order - b.order);
    setMenuPanel(mainMenuSort);
  };

  const userInfo = JSON.parse(localStorage.getItem('user') || '{}');
  const profileName = userInfo['profile']['profile']['name'] || null;

  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission('network_users', 'create', 'admin');
  const legacyMenuItems: MenuItem[] =
    userInfo.profile.profile.name != 'investor'
      ? [
          {
            id: 'reports',
            label: 'Relatórios',
            icon: Table,
            order: 12,
            comingSoon: profileName !== 'admin' && true,
          },
          ...(isAdmin
            ? [
                {
                  id: 'admin',
                  label: 'Administração',
                  icon: Settings,
                  order: 13,
                },
              ]
            : []),
        ]
      : [];

  const MenuItemComponent = ({
    item,
    isActive,
    level = 0,
  }: {
    item: MenuItem;
    isActive: boolean;
    level?: number;
  }) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const paddingLeft = collapsed ? 'px-0' : level === 0 ? 'px-3' : 'px-6';
    const isParentActive =
      isActive ||
      (hasChildren && item.children!.some((child) => child.id === currentPage));

    const getButtonVariant = () => {
      if (level === 0) {
        return isParentActive ? 'default' : 'ghost';
      } else {
        return isActive ? 'subtle' : 'ghost';
      }
    };

    const buttonContent = (
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center">
          <item.icon className={cn('h-4 w-4', !collapsed && 'mr-2')} />
          {!collapsed && (
            <span className="flex items-center gap-2">
              {item.label}
              {item.comingSoon && (
                <Badge
                  variant="secondary"
                  className="text-[10px] uppercase bg-muted text-muted-foreground"
                >
                  Em breve
                </Badge>
              )}
            </span>
          )}
        </div>
      </div>
    );

    const button = (
      <Button
        variant={getButtonVariant()}
        disabled={item.comingSoon}
        className={cn(
          'w-full',
          collapsed ? 'justify-center px-0' : 'justify-start',
          paddingLeft,
          level > 0 &&
            isActive &&
            'bg-primary/10 text-primary hover:bg-primary/20'
        )}
        onClick={() => {
          if (item.comingSoon) return;
          onPageChange(item.id as DashboardPage);
          if (window.innerWidth < 768) {
            onMobileMenuClose();
          }
        }}
      >
        {buttonContent}
      </Button>
    );

    if (item.comingSoon) {
      return (
        <TooltipProvider>
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent side="right">
              <p>🚧 Em breve</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    if (hasChildren && !collapsed) {
      return (
        <Collapsible
          open={isExpanded}
          onOpenChange={() => toggleExpanded(item.id)}
        >
          <CollapsibleTrigger asChild>
            <Button
              variant={isParentActive ? 'default' : 'ghost'}
              className={cn('w-full justify-between', paddingLeft)}
            >
              <div className="flex items-center">
                <item.icon className="h-4 w-4 mr-2" />
                <span>{item.label}</span>
              </div>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1">
            {item.children?.map((child) => (
              <MenuItemComponent
                key={child.id}
                item={child}
                isActive={currentPage === child.id}
                level={level + 1}
              />
            ))}
          </CollapsibleContent>
        </Collapsible>
      );
    }

    return button;
  };

  const fetchFeatureFlags = async () => {
    const response = await apiService.listFeatureFlags();
    setFeatureFlags(response);
  };

  useEffect(() => {
    fetchFeatureFlags();
  }, []);

  useEffect(() => {
    createMenu();
  }, [featureFlags]);

  return (
    <TooltipProvider>
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onMobileMenuClose}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-30 h-full bg-card border-r',
          'transition-all duration-300 ease-in-out',
          collapsed ? 'sidebar-collapsed' : 'sidebar-expanded',
          'md:translate-x-0',
          mobileMenuOpen
            ? 'translate-x-0'
            : '-translate-x-full md:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between px-4 border-b">
            {!collapsed && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-semibold text-lg">TwoD Dashboard</span>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={onMobileMenuClose}
              >
                <X className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="hidden md:flex"
                onClick={onToggleCollapse}
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 px-3 py-4">
            <div className="space-y-2">
              {menuPanel?.map((item) => (
                <MenuItemComponent
                  key={item.id}
                  item={item}
                  isActive={
                    currentPage === item.id ||
                    Boolean(
                      item.children &&
                        item.children.some((child) => child.id === currentPage)
                    )
                  }
                />
              ))}

              <div className="py-2">
                <Separator />
              </div>

              {legacyMenuItems.map((item) => (
                <MenuItemComponent
                  key={item.id}
                  item={item}
                  isActive={currentPage === item.id}
                />
              ))}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            {!collapsed && user && (
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {user.role}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
