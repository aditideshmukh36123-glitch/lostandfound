import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ITEM_CATEGORIES } from '../types';
import type { ItemCategory, ItemStatus, LostFoundItem } from '../types';

interface ReportModalProps {
  isOpen: boolean;
  initialStatus: ItemStatus;
  nextRefNumber: number;
  onClose: () => void;
  onSubmit: (item: LostFoundItem) => void;
}

export function ReportModal({
  isOpen,
  initialStatus,
  nextRefNumber,
  onClose,
  onSubmit,
}: ReportModalProps) {
  const [status, setStatus] = useState<ItemStatus>(initialStatus);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('ID Cards');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setStatus(initialStatus);
    setError('');
  }, [initialStatus, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter the item name.');
      return;
    }
    if (!location.trim()) {
      setError('Enter the campus location.');
      return;
    }

    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);

    const newItem: LostFoundItem = {
      id: `item-${Date.now()}`,
      name: name.trim(),
      category,
      status,
      location: location.trim(),
      date: `${dd}.${mm}.${yy}`,
      dateSort: now.toISOString(),
      description:
        description.trim() ||
        `Reported as ${status} near ${location.trim()}. Share an identifying detail to verify.`,
      imageAlt: `${name.trim()} archive plate`,
      reporterName: reporterName.trim() || 'You',
      refCode: String(nextRefNumber).padStart(3, '0'),
      userSubmitted: true,
    };

    onSubmit(newItem);
    setName('');
    setLocation('');
    setDescription('');
    setReporterName('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171916]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="drawer-enter relative max-h-[92vh] w-full max-w-lg overflow-y-auto border border-[#171916] bg-[#EAECE6] text-[#171916]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#171916] px-6 py-3.5">
          <h3
            id="report-modal-title"
            className="font-mono text-xs font-semibold tracking-[0.1em] text-[#171916]"
          >
            NEW ENTRY / NO. {String(nextRefNumber).padStart(3, '0')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report form"
            className="inline-flex h-8 w-8 items-center justify-center border border-transparent text-[#171916] hover:border-[#171916]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Status Toggle */}
          <div className="grid grid-cols-2 border border-[#171916]">
            <button
              type="button"
              onClick={() => setStatus('lost')}
              className={`h-10 font-mono text-xs font-semibold tracking-wider transition-colors ${
                status === 'lost'
                  ? 'bg-[#171916] text-[#EAECE6]'
                  : 'bg-[#EAECE6] text-[#52554D] hover:text-[#171916]'
              }`}
            >
              + I LOST SOMETHING
            </button>
            <button
              type="button"
              onClick={() => setStatus('found')}
              className={`h-10 border-l border-[#171916] font-mono text-xs font-semibold tracking-wider transition-colors ${
                status === 'found'
                  ? 'bg-[#C8F45A] text-[#171916]'
                  : 'bg-[#EAECE6] text-[#52554D] hover:text-[#171916]'
              }`}
            >
              + I FOUND SOMETHING
            </button>
          </div>

          <div>
            <label
              htmlFor="report-name"
              className="block font-mono text-[11px] tracking-[0.06em] text-[#52554D]"
            >
              ITEM NAME
            </label>
            <input
              id="report-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Silver AirPods case, canvas tote"
              className="mt-1.5 h-10 w-full border border-[#171916] bg-[#F2F3EE] px-3 text-sm text-[#171916] placeholder:text-[#6A6E65] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="report-category"
                className="block font-mono text-[11px] tracking-[0.06em] text-[#52554D]"
              >
                CATEGORY
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="mt-1.5 h-10 w-full border border-[#171916] bg-[#F2F3EE] px-3 text-sm text-[#171916] focus:outline-none"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="report-reporter"
                className="block font-mono text-[11px] tracking-[0.06em] text-[#52554D]"
              >
                YOUR NAME (OPT.)
              </label>
              <input
                id="report-reporter"
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g. Alex M."
                className="mt-1.5 h-10 w-full border border-[#171916] bg-[#F2F3EE] px-3 text-sm text-[#171916] placeholder:text-[#6A6E65] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="report-location"
              className="block font-mono text-[11px] tracking-[0.06em] text-[#52554D]"
            >
              CAMPUS LOCATION
            </label>
            <input
              id="report-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Library 3F, Architecture Annex"
              className="mt-1.5 h-10 w-full border border-[#171916] bg-[#F2F3EE] px-3 text-sm text-[#171916] placeholder:text-[#6A6E65] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="report-description"
              className="block font-mono text-[11px] tracking-[0.06em] text-[#52554D]"
            >
              DESCRIPTION
            </label>
            <textarea
              id="report-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Color, marks, or exact spot..."
              className="mt-1.5 w-full resize-none border border-[#171916] bg-[#F2F3EE] p-3 text-sm text-[#171916] placeholder:text-[#6A6E65] focus:outline-none"
            />
          </div>

          {error && (
            <p className="font-mono text-xs text-[#B8391A]">{error}</p>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-[#C2C5BC] pt-4">
            <span className="font-mono text-[10px] tracking-wider text-[#52554D]">
              SAVED TO MY ACTIVITY
            </span>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center border border-[#171916] bg-[#C8F45A] px-5 font-mono text-xs font-semibold tracking-wider text-[#171916] transition-colors hover:bg-[#171916] hover:text-[#C8F45A]"
            >
              PUBLISH ENTRY +
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
