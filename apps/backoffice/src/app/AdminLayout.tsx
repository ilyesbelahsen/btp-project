import {
  Building2,
  ChevronDown,
  HardHat,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings2,
  ShieldCheck,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { NavLink, useNavigate } from 'react-router-dom';
import { authService } from '../features/auth/auth.service';
import type { PlatformAdmin } from '../features/auth/types';
import { useState } from 'react';

type AdminLayoutProps = {
  admin: PlatformAdmin;
  children: React.ReactNode;
};

const navigation = [
  { label: 'Vue d’ensemble', to: '/', icon: LayoutDashboard },
  { label: 'Entreprises', to: '/companies', icon: Building2 },
  { label: 'Forfaits', to: '/plans', icon: Package },
];

export function AdminLayout({ admin, children }: AdminLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useMutation({
    mutationFn: authService.logout,
    onSettled: async () => {
      queryClient.clear();
      navigate('/login', { replace: true });
    },
  });

  const initials = `${admin.firstName.charAt(0)}${admin.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="BTP Manager administration">
          <span className="brand-mark"><HardHat size={21} /></span>
          <span className="brand-copy">
            <strong>BTP Manager</strong>
            <small>ADMINISTRATION</small>
          </span>
        </NavLink>

        <div className="sidebar-label">PILOTAGE</div>
        <nav className="side-nav" aria-label="Navigation principale">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/companies/new"
            className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
          >
            <Plus size={17} strokeWidth={1.8} />
            <span>Créer une entreprise</span>
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="security-note">
            <ShieldCheck size={16} />
            <span>Accès interne sécurisé</span>
          </div>
          <div className="sidebar-version">BTP Manager · Back-office</div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Administration</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">Espace plateforme</span>
          </div>
          <div className="topbar-actions">
            <NavLink className="quick-create" to="/companies/new">
              <Plus size={16} />
              <span>Nouvelle entreprise</span>
            </NavLink>
            <div className="admin-menu-wrap">
              <button
                className="admin-menu-trigger"
                type="button"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span className="admin-avatar">{initials}</span>
                <span className="admin-menu-copy">
                  <strong>{admin.firstName} {admin.lastName}</strong>
                  <small>Administrateur plateforme</small>
                </span>
                <ChevronDown size={15} />
              </button>
              {menuOpen ? (
                <div className="admin-menu">
                  <span className="admin-menu-email">{admin.email}</span>
                  <button
                    className="admin-menu-item"
                    type="button"
                    onClick={() => logout.mutate()}
                  >
                    <LogOut size={15} />
                    Se déconnecter
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="workspace-footer">
          <span><Settings2 size={13} /> Console de gestion interne</span>
          <span>Les accès clients sont isolés par entreprise</span>
        </footer>
      </div>
    </div>
  );
}
