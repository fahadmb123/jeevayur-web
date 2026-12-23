import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LayoutDashboard,
  Users,
  Sparkles,
  Settings,
  Inbox,
  Image as ImageIcon,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ROUTES } from '@/shared/config/routes';
import { useRequests } from '@/features/requests';
import type { DoctorNavItem } from '@/features/doctor/types';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { ConfirmSignOutModal } from '@/shared/ui/ConfirmSignOutModal';
import feviconImg from '@/assets/fevicon_rendered.png';
import './DoctorSidebar.css';

export interface DoctorSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

let globalSidebarOpen = true;
const sidebarListeners = new Set<(open: boolean) => void>();

export const useDoctorSidebar = () => {
  const [isOpen, setIsOpen] = useState(globalSidebarOpen);

  useEffect(() => {
    const listener = (open: boolean) => setIsOpen(open);
    sidebarListeners.add(listener);
    return () => {
      sidebarListeners.delete(listener);
    };
  }, []);

  const toggle = useCallback(() => {
    globalSidebarOpen = !globalSidebarOpen;
    sidebarListeners.forEach((l) => l(globalSidebarOpen));
  }, []);

  return [isOpen, toggle] as const;
};

export const DoctorSidebar: React.FC<DoctorSidebarProps> = React.memo(({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const { pendingCount } = useRequests();
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate(ROUTES.LOGIN);
    } finally {
      setIsLoggingOut(false);
      setIsSignOutModalOpen(false);
    }
  }, [logout, navigate]);

  const clinicalItems = useMemo<DoctorNavItem[]>(
    () => [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: ROUTES.DOCTOR,
        icon: <LayoutDashboard size={19} strokeWidth={1.85} />,
      },
      {
        id: 'requests',
        label: 'Consultations',
        path: ROUTES.DOCTOR_REQUESTS,
        icon: <Inbox size={19} strokeWidth={1.85} />,
        badge: pendingCount > 0 ? pendingCount : undefined,
      },
      {
        id: 'patients',
        label: 'Patients',
        path: ROUTES.DOCTOR_PATIENTS,
        icon: <Users size={19} strokeWidth={1.85} />,
      },
    ],
    [pendingCount]
  );

  const sanctuaryItems = useMemo<DoctorNavItem[]>(
    () => [
      {
        id: 'yoga',
        label: 'Yoga Schedule',
        path: ROUTES.DOCTOR_YOGA,
        icon: <Sparkles size={19} strokeWidth={1.85} />,
      },
      {
        id: 'gallery',
        label: 'Gallery',
        path: ROUTES.DOCTOR_GALLERY,
        icon: <ImageIcon size={19} strokeWidth={1.85} />,
      },
    ],
    []
  );

  const systemItems = useMemo<DoctorNavItem[]>(
    () => [
      {
        id: 'settings',
        label: 'Settings',
        path: ROUTES.DOCTOR_SETTINGS,
        icon: <Settings size={19} strokeWidth={1.85} />,
      },
    ],
    []
  );

  const handleNavClick = useCallback(
    (id: string) => {
      if (id === 'requests') {
        queryClient.invalidateQueries({ queryKey: ['requests'] });
      } else if (id === 'patients') {
        queryClient.invalidateQueries({ queryKey: ['patients'] });
      } else if (id === 'dashboard') {
        queryClient.invalidateQueries({ queryKey: ['patients'] });
        queryClient.invalidateQueries({ queryKey: ['requests'] });
        queryClient.invalidateQueries({ queryKey: ['doctor', 'stats'] });
      }
    },
    [queryClient]
  );

  const renderNavItem = useCallback(
    (item: DoctorNavItem) => {
      const isActive =
        item.path === ROUTES.DOCTOR
          ? location.pathname === ROUTES.DOCTOR || location.pathname === `${ROUTES.DOCTOR}/`
          : location.pathname.startsWith(item.path);

      return (
        <Link
          key={item.id}
          to={item.path}
          onClick={() => handleNavClick(item.id)}
          className={`doctor-sidebar__item ${
            isActive ? 'doctor-sidebar__item--active' : ''
          } ${!isOpen ? 'doctor-sidebar__item--collapsed' : ''}`}
          title={!isOpen ? item.label : undefined}
          aria-current={isActive ? 'page' : undefined}
        >
          <div className="doctor-sidebar__item-icon">{item.icon}</div>
          {isOpen && <span className="doctor-sidebar__item-text">{item.label}</span>}
          {item.badge !== undefined && (
            <span
              className={`doctor-sidebar__badge ${
                isActive ? 'doctor-sidebar__badge--active' : ''
              }`}
            >
              {item.badge}
            </span>
          )}
        </Link>
      );
    },
    [isOpen, location.pathname, handleNavClick]
  );

  return (
    <aside
      className={`doctor-sidebar ${!isOpen ? 'doctor-sidebar--collapsed' : ''}`}
      aria-label="Doctor Portal Navigation"
    >
      <div className={`doctor-sidebar__header ${!isOpen ? 'doctor-sidebar__header--collapsed' : ''}`}>
        {isOpen ? (
          <>
            <div className="doctor-sidebar__brand-area">
              <BrandLogo linkTo={ROUTES.DOCTOR} size="sm" showDivider={false} />
            </div>
            <button
              type="button"
              className="doctor-sidebar__toggle-btn"
              onClick={onToggle}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose size={18} strokeWidth={1.8} />
            </button>
          </>
        ) : (
          <button
            type="button"
            className="doctor-sidebar__expand-btn"
            onClick={onToggle}
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <img
              src={feviconImg}
              alt="Jeevayurniketan Emblem"
              className="doctor-sidebar__collapsed-emblem"
            />
            <div className="doctor-sidebar__expand-hint" aria-hidden="true">
              <PanelLeftOpen size={16} strokeWidth={2} />
            </div>
          </button>
        )}
      </div>

      <nav className="doctor-sidebar__nav">
        <div className="doctor-sidebar__group">
          {isOpen && <span className="doctor-sidebar__group-title">Clinical</span>}
          <div className="doctor-sidebar__group-list">{clinicalItems.map(renderNavItem)}</div>
        </div>

        <div className="doctor-sidebar__group">
          {isOpen && <span className="doctor-sidebar__group-title">Sanctuary</span>}
          <div className="doctor-sidebar__group-list">{sanctuaryItems.map(renderNavItem)}</div>
        </div>

        <div className="doctor-sidebar__group doctor-sidebar__group--bottom">
          {isOpen && <span className="doctor-sidebar__group-title">Preferences</span>}
          <div className="doctor-sidebar__group-list">
            {systemItems.map(renderNavItem)}
            <div className="doctor-sidebar__divider" aria-hidden="true" />
            <button
              type="button"
              className={`doctor-sidebar__item doctor-sidebar__item--logout ${
                !isOpen ? 'doctor-sidebar__item--collapsed' : ''
              }`}
              onClick={() => setIsSignOutModalOpen(true)}
              title={!isOpen ? 'Sign Out' : undefined}
              aria-label="Sign Out"
            >
              <div className="doctor-sidebar__item-icon">
                <LogOut size={19} strokeWidth={1.85} />
              </div>
              {isOpen && <span className="doctor-sidebar__item-text">Sign Out</span>}
            </button>
          </div>
        </div>
      </nav>

      <ConfirmSignOutModal
        isOpen={isSignOutModalOpen}
        onClose={() => setIsSignOutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
        title="Sign Out of Practitioner Portal"
        description="Are you sure you want to sign out of your practitioner session? You will be returned to the login screen."
        confirmText="Sign Out"
      />
    </aside>
  );
});

DoctorSidebar.displayName = 'DoctorSidebar';
