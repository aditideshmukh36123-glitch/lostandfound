import { useEffect, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import type { LostFoundItem } from '../types';
import { ItemImage } from './ItemImage';

interface ItemDetailModalProps {
  item: LostFoundItem | null;
  hasInquiry: boolean;
  onClose: () => void;
  onInquirySent: (itemId: string) => void;
}

export function ItemDetailModal({
  item,
  hasInquiry,
  onClose,
  onInquirySent,
}: ItemDetailModalProps) {
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMessage('');
    setEmail('');
    setSubmitted(hasInquiry);
    setError('');
  }, [item?.id, hasInquiry]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isFound = item.status === 'found';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid campus email address.');
      return;
    }
    if (message.trim().length < 6) {
      setError('Add a short identifying detail or sighting location.');
      return;
    }
    setError('');
    setSubmitted(true);
    onInquirySent(item.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171916]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      onClick={onClose}
    >
      <div
        className="drawer-enter relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#171916] bg-[#EAECE6] text-[#171916]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#171916] px-6 py-3.5 font-mono text-[11px] tracking-[0.08em]">
          <div className="flex items-center gap-3">
            <span className="tabular-nums text-[#52554D]">NO. {item.refCode}</span>
            <span aria-hidden="true" className="text-[#9A9E93]">/</span>
            <span
              className={`font-semibold ${
                isFound
                  ? 'bg-[#C8F45A] px-1.5 py-0.5 text-[#171916]'
                  : 'text-[#B8391A]'
              }`}
            >
              {isFound ? 'FOUND' : 'LOST'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close item details"
            className="inline-flex h-8 w-8 items-center justify-center border border-transparent text-[#171916] hover:border-[#171916]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid gap-6 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <ItemImage
                src={item.image}
                alt={item.imageAlt}
                category={item.category}
                name={item.name}
                refCode={item.refCode}
                className="aspect-[4/3] w-full border border-[#C2C5BC]"
              />
            </div>

            <div className="flex flex-col sm:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#52554D]">
                {item.category.toUpperCase()}
              </p>
              <h3
                id="item-detail-title"
                className="mt-1.5 font-display text-2xl font-black uppercase leading-tight tracking-[-0.025em] text-[#171916]"
              >
                {item.name}
              </h3>

              <div className="mt-4 space-y-2 border-y border-[#C2C5BC] py-3.5 text-sm">
                <div className="flex items-start gap-2 text-[#171916]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#52554D]" aria-hidden="true" />
                  <span>{item.location}</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] text-[#52554D] tabular-nums">
                  <span>{item.date}</span>
                  <span aria-hidden="true">/</span>
                  <span>POSTED BY {item.reporterName.toUpperCase()}</span>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#3F423B]">
                {item.description}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#171916] pt-6">
            {submitted ? (
              <div className="border border-[#171916] bg-[#C8F45A] p-4 text-sm text-[#171916]">
                <p className="font-mono text-xs font-semibold tracking-wider">
                  NOTE LOGGED IN MY ACTIVITY
                </p>
                <p className="mt-1">
                  This is a frontend preview — in production, {item.reporterName} would receive your message directly to arrange pickup.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <p className="font-mono text-xs font-semibold tracking-[0.06em] text-[#171916]">
                  {isFound ? 'CLAIM THIS ITEM' : 'REPORT A SIGHTING'}
                </p>
                <div className="grid gap-3 sm:grid-cols-12">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="h-10 border border-[#171916] bg-[#F2F3EE] px-3 text-sm text-[#171916] placeholder:text-[#6A6E65] focus:outline-none sm:col-span-7"
                  />
                  <button
                    type="submit"
                    className="h-10 border border-[#171916] bg-[#171916] px-4 font-mono text-xs font-medium tracking-wider text-[#EAECE6] transition-colors hover:bg-[#C8F45A] hover:text-[#171916] sm:col-span-5"
                  >
                    {isFound ? 'SEND CLAIM NOTE' : 'SHARE A LEAD'}
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isFound
                      ? 'Add one identifying detail to confirm ownership...'
                      : 'Where and when did you see it?'
                  }
                  className="w-full resize-none border border-[#171916] bg-[#F2F3EE] p-3 text-sm text-[#171916] placeholder:text-[#6A6E65] focus:outline-none"
                />
                {error && (
                  <p className="font-mono text-xs text-[#B8391A]">{error}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
