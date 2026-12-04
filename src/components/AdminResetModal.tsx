import { useEffect, useState, type FormEvent } from 'react';
import { formatDisplayDate } from '../data/rooms';

export type ResetMode = 'past' | 'all';

interface AdminResetModalProps {
  isOpen: boolean;
  totalLoadedBookings: number;
  pastBookingsCount: number;
  todayWibDate: string;
  isResetting: boolean;
  onClose: () => void;
  onConfirmReset: (mode: ResetMode, autoBackupExcel: boolean) => Promise<void>;
}

export function AdminResetModal({
  isOpen,
  totalLoadedBookings,
  pastBookingsCount,
  todayWibDate,
  isResetting,
  onClose,
  onConfirmReset,
}: AdminResetModalProps) {
  const [mode, setMode] = useState<ResetMode>('past');
  const [autoBackupExcel, setAutoBackupExcel] = useState(true);
  const [confirmText, setConfirmText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(pastBookingsCount > 0 ? 'past' : 'all');
      setAutoBackupExcel(true);
      setConfirmText('');
      setErrorMsg('');
    }
  }, [isOpen, pastBookingsCount]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isResetting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isResetting, onClose]);

  if (!isOpen) return null;

  const isResetAll = mode === 'all';
  const isConfirmValid = !isResetAll || confirmText.trim().toUpperCase() === 'RESET';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isResetting) return;
    if (!isConfirmValid) {
      setErrorMsg('Please type RESET to confirm deleting all booking records.');
      return;
    }
    setErrorMsg('');
    await onConfirmReset(mode, autoBackupExcel);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ceva-navy/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isResetting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-reset-title"
    >
      <div className="w-full max-w-lg rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl overflow-hidden">
        <header className="flex items-start justify-between gap-4 px-6 py-4 bg-gradient-to-r from-ceva-navy to-ceva-blue text-light-on-primary">
          <div>
            <h2 id="admin-reset-title" className="font-headline text-title-lg">
              Admin Database Cleanup &amp; Reset
            </h2>
            <p className="font-body text-body-sm text-light-on-primary-container">
              Backup and clear old or all booking records safely.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isResetting}
            aria-label="Close dialog"
            className="p-1 rounded text-light-on-primary hover:bg-light-surface-bright/15 disabled:opacity-50 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-label text-label-md text-ceva-navy">Current Bookings in View</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Live view supports up to 10,000 latest schedules; Excel backup &amp; database storage
                support unlimited records.
              </p>
            </div>
            <span className="font-mono text-title-lg font-bold text-ceva-navy tabular-nums shrink-0">
              {totalLoadedBookings}
            </span>
          </div>

          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <span className="font-label text-label-md text-ceva-navy">Select Cleanup Option</span>

            <label
              className={`flex items-start gap-3 p-3.5 rounded border cursor-pointer transition-colors ${
                mode === 'past'
                  ? 'border-ceva-blue bg-light-secondary-container/35'
                  : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
              }`}
            >
              <input
                type="radio"
                name="resetMode"
                value="past"
                checked={mode === 'past'}
                onChange={() => {
                  setMode('past');
                  setErrorMsg('');
                }}
                className="mt-1 accent-ceva-blue"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-lg text-ceva-navy">
                    Delete Past Bookings Only (Recommended)
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {pastBookingsCount} past
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Removes bookings dated before {formatDisplayDate(todayWibDate)}. Today&apos;s and
                  upcoming schedules remain intact.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3.5 rounded border cursor-pointer transition-colors ${
                mode === 'all'
                  ? 'border-ceva-red bg-light-error-container/25'
                  : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
              }`}
            >
              <input
                type="radio"
                name="resetMode"
                value="all"
                checked={mode === 'all'}
                onChange={() => {
                  setMode('all');
                  setErrorMsg('');
                }}
                className="mt-1 accent-ceva-red"
              />
              <div className="flex-1">
                <span className="font-label text-label-lg text-ceva-red">
                  Reset All Bookings to 0
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Permanently deletes every booking record in the database so the counter starts fresh at 0.
                </p>
              </div>
            </label>
          </div>

          <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded border border-success/30 bg-success-container/50 cursor-pointer">
            <input
              type="checkbox"
              checked={autoBackupExcel}
              onChange={(e) => setAutoBackupExcel(e.target.checked)}
              className="accent-success w-4 h-4"
            />
            <span className="font-body text-body-sm text-on-success-container font-medium">
              Automatically download full Excel backup (.xlsx) before resetting
            </span>
          </label>

          {isResetAll && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-red">
                Type <span className="font-mono font-bold">RESET</span> to confirm deleting all bookings
              </span>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => {
                  setConfirmText(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Type RESET"
                className="w-full rounded border border-ceva-red/50 bg-light-surface-container-lowest px-3.5 py-2 font-mono text-body-md text-light-on-surface focus:border-ceva-red focus:ring-2 focus:ring-ceva-red/20 outline-none"
              />
            </label>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isResetting}
              className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isResetting || !isConfirmValid}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded font-label text-label-lg text-white disabled:opacity-50 transition-colors whitespace-nowrap ${
                isResetAll ? 'bg-ceva-red hover:bg-light-tertiary' : 'bg-ceva-navy hover:bg-ceva-blue'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isResetting ? 'hourglass_top' : 'delete_sweep'}
              </span>
              <span>
                {isResetting
                  ? 'Resetting...'
                  : isResetAll
                    ? 'Backup & Reset to 0'
                    : 'Cleanup Past Bookings'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
