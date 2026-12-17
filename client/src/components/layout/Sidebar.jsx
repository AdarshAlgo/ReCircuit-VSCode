import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPortalTitle } from '../../utils/roleLabels';
import {
  LayoutDashboard,
  CalendarPlus,
  Package,
  Building2,
  Route,
  Users,
  CheckCircle2,
  FileText,
  BarChart3,
  ShieldCheck,
  Database,
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const citizenNav = [
    { name: 'Overview', path: '/citizen', icon: LayoutDashboard },
    { name: 'Schedule Pickup', path: '/citizen/new-pickup', icon: CalendarPlus },
    { name: 'My Pickups', path: '/citizen/pickups', icon: Package },
    { name: 'Find Centers', path: '/centers', icon: Building2 },
  ];

  const centerNav = [
    { name: 'Center Overview', path: '/center', icon: LayoutDashboard },
    { name: 'Incoming Requests', path: '/center/pickups', icon: Package },
    { name: 'Batches & Routes', path: '/center/batches', icon: Route },
    { name: 'Facility Profile', path: '/center/profile', icon: Building2 },
  ];

  const adminNav = [
    { name: 'Platform Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Center Approvals', path: '/admin/centers', icon: ShieldCheck },
    { name: 'Registered Users', path: '/admin/users', icon: Users },
    { name: 'Global Pickups', path: '/admin/pickups', icon: Package },
    { name: 'System Audit Logs', path: '/admin/audit-logs', icon: FileText },
    { name: 'Live MongoDB Explorer', path: '/admin/database', icon: Database },
  ];

  const navItems =
    user.role === 'admin' ? adminNav : user.role === 'center' ? centerNav : citizenNav;

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 hidden lg:block min-h-[calc(100vh-4rem)] p-4 flex-shrink-0 transition-colors">
      <div className="mb-6 px-3 py-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-100 dark:border-slate-700/60">
        <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-400">
          Current Workspace
        </span>
        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5">
          {getPortalTitle(user.role)}
        </p>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/citizen' || item.path === '/center' || item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold shadow-xs border border-teal-100 dark:border-teal-900/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
