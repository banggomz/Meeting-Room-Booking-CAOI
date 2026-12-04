import { useEffect, useState } from 'react';
import { ADMIN_ACCOUNTS } from '../data/rooms';
import type { ViewMode } from '../types';

interface HeaderProps {
  activeView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  currentAdmin: string | null;
  onAdminActionClick: () => void;
  onExportExcel: () => void;
  onOpenResetModal: () => void;
  showResetAction?: boolean;
  isExportingExcel?: boolean;
}

function getJakartaTimeString(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    return `${formatted} WIB`;
  } catch {
    return '09:45 AM WIB';
  }
}

export function Header({
  activeView,
  onNavigate,
  currentAdmin,
  onAdminActionClick,
  onExportExcel,
  onOpenResetModal,
  showResetAction = false,
  isExportingExcel = false,
}: HeaderProps) {
  const [clockLabel, setClockLabel] = useState<string>(() => getJakartaTimeString());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockLabel(getJakartaTimeString());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const adminShortName = currentAdmin
    ? ADMIN_ACCOUNTS.find((a) => a.email === currentAdmin)?.shortName ??
      currentAdmin.split('@')[0].toUpperCase()
    : null;

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-ceva-navy to-ceva-blue text-light-on-primary shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-4">
        {/* Primary Navigation */}
        <nav aria-label="Primary Navigation" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            aria-current={activeView === 'dashboard' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeView === 'dashboard'
                ? 'bg-ceva-navy/85 text-light-on-primary shadow-sm'
                : 'text-light-on-primary hover:bg-ceva-navy/50'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              dashboard
            </span>
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            aria-current={activeView === 'calendar' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeView === 'calendar'
                ? 'bg-ceva-navy/85 text-light-on-primary shadow-sm'
                : 'text-light-on-primary hover:bg-ceva-navy/50'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              calendar_view_week
            </span>
            <span>Booking Calendar</span>
          </button>
        </nav>

        {/* Actions & Admin Status */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded bg-ceva-navy/80 text-light-on-primary font-mono text-mono-md tabular-nums whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              schedule
            </span>
            <span>{clockLabel}</span>
          </div>

          {currentAdmin && (
            <>
              <button
                type="button"
                onClick={onExportExcel}
                disabled={isExportingExcel}
                title="Download all bookings backup to Excel (.xlsx)"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-success/60 bg-success text-white font-label text-label-md whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-60 transition-opacity duration-150 shadow-sm"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  download
                </span>
                <span>{isExportingExcel ? 'Exporting...' : 'Export Excel'}</span>
              </button>

              {showResetAction && (
                <button
                  type="button"
                  onClick={onOpenResetModal}
                  title="Backup and reset or clean up booking records (available at 10,000+ bookings)"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-ceva-red/70 bg-ceva-red text-on-ceva-red font-label text-label-md whitespace-nowrap shrink-0 hover:bg-light-tertiary transition-colors duration-150 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    delete_sweep
                  </span>
                  <span>Reset Data</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onAdminActionClick}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded border font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentAdmin
                ? 'border-light-brown bg-light-brown-soft text-on-light-brown hover:bg-light-brown'
                : 'border-light-on-primary/40 bg-ceva-navy/75 text-light-on-primary hover:bg-ceva-navy'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>{adminShortName ? `Admin: ${adminShortName} (Logout)` : 'Admin Login'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
