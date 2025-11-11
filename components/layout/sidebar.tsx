'use client';

import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  BarChart3,
  Home,
  Table,
  FileText,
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
} from 'lucide-react';
import { DashboardPage } from './dashboard-layout';
import { useEffect, useState } from 'react';
import { usePermissions } from '@/hooks/user-permissions';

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
  order: number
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

  const toggleExpanded = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const mainMenuItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, order: 1 },
    { id: 'meta', label: 'Meta', icon: Home, order: 12 },
    {
      id: 'network',
      label: 'Network',
      icon: Network,
      order: 2,
      children: [
        { id: 'network_teams', label: 'Teams', icon: Users, order: 1 },
        { id: 'network_users', label: 'Usuários', icon: UserCheck, order: 2 },
        { id: 'network_register_user', label: 'Cadastrar usuários', icon: UserCheck, order: 3 },
      ],
    },
    // { id: 'reports', label: 'Reports', icon: FileText,  order: 3 },
    { id: 'tickets', label: 'Tickets', icon: Ticket,  order: 4 },
    {
      id: 'tools',
      label: 'Tools',
      order: 5,
      icon: Wrench,
      children: [
        { id: 'tools_creative', label: 'Creative', icon: Palette, order: 1 },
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
        { id: 'finances_finance', label: 'Financeiro', icon: DollarSign, order: 1 },
        { id: 'finances_operation_resume', label: 'Resumo da Operação', icon: PieChart, order: 2 },
        {
          id: 'finances_investment_resume',
          label: 'Resumo de Investimentos',
          icon: TrendingUp, order: 3
        },
      ],
    },
    { id: 'manager', label: 'Gestores', icon: Crown,  order: 7 },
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
      id: 'compliance',
       order: 9,
      label: 'Compliance',
      icon: Shield,
    },
    {
      id: 'campaigns',
       order: 3,
      label: 'Campanhas',
      icon: Shield,
    }
  ];

  const createMenu = () => {
    const mainMenu = new Set<MenuItem>();
    const permissions = JSON.parse(localStorage.getItem('permissions') || '{}');

    // console.log("permissions: ", permissions.modules)
    if (permissions) {
      if (permissions.modules) {
      for (const [key] of Object.entries(permissions.modules)) {
        for (let i = 0; i < mainMenuItems.length; i++) {
          const curr = mainMenuItems[i];
          const splitCurrId = key.split('_');
          const existPermission = splitCurrId[0] === key;
        
          if (existPermission) {
          
            if (curr.children?.length) {
              const newChildren = [];
              for (let j = 0; j < curr.children.length; j++) {
                if (permissions.modules[curr.children[j].id]) {
                  newChildren.push(curr.children[j])
                }
              }
              delete curr.children;
              curr.children = newChildren
              mainMenu.add(curr);
            } else {
              if (permissions.modules[curr.id]) {
                mainMenu.add(curr);
              }
            }
          }
        }
      }
      }
    }
   
    const mainMenuSort = [...mainMenu].sort((a, b) => a.order - b.order);
    setMenuPanel(mainMenuSort);
  }
  
  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission("network_users", "create", "admin");
  const isManager = hasPermission("network_users", "create", "manager");
  const legacyMenuItems: MenuItem[] = [
    { id: 'reports', label: 'Relatórios', icon: Table, order: 12 },
    ...(isAdmin
      ? [{ id: 'admin', label: 'Administração', icon: Settings, order: 13 }]
      : []),
  ];

  const MenuItem = ({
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

    // Parent is active if it's the current page or any of its children is the current page
    const isParentActive =
      isActive ||
      (hasChildren && item.children!.some((child) => child.id === currentPage));

    // Different style for submenu items
    const getButtonVariant = () => {
      if (level === 0) {
        return isParentActive ? 'default' : 'ghost';
      } else {
        // Submenu items get a more subtle highlight
        return isActive ? 'subtle' : 'ghost';
      }
    };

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
              <MenuItem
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

    return (
      <Button
        variant={getButtonVariant()}
        className={cn(
          'w-full',
          collapsed ? 'justify-center px-0' : 'justify-start',
          paddingLeft,
          level > 0 &&
            isActive &&
            'bg-primary/10 text-primary hover:bg-primary/20'
        )}
        onClick={() => {
          onPageChange(item.id as DashboardPage);
          if (window.innerWidth < 768) {
            onMobileMenuClose();
          }
        }}
      >
        <item.icon
          className={cn(
            'h-4 w-4',
            !collapsed && level === 0 && 'mr-2',
            !collapsed && level > 0 && 'mr-2'
          )}
        />
        {!collapsed && <span>{item.label}</span>}
      </Button>
    );
  };

  useEffect(() =>{
    createMenu()
  }, [])

  return (
    <>
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onMobileMenuClose}
        />
      )}

      {/* Sidebar */}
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
          {/* Header */}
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
              {/* Mobile Close Button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={onMobileMenuClose}
              >
                <X className="h-4 w-4" />
              </Button>

              {/* Desktop Collapse Button */}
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

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <div className="space-y-2">
              {/* Main Menu Items */}
              {menuPanel?.map((item) => (
                <MenuItem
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

              {/* Separator */}
              <div className="py-2">
                <Separator />
              </div>

              {/* Legacy Menu Items */}
              {legacyMenuItems.map((item) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  isActive={currentPage === item.id}
                />
              ))}
            </div>
          </ScrollArea>

          {/* User Info */}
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
    </>
  );
}
