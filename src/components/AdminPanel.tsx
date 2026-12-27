import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Lock, Shield, X } from 'lucide-react';
import { authService } from '../services/authService';
import type { ItemClaim, LostFoundItem, StudentUser } from '../types';
import { ItemImage } from './ItemImage';
import { ClaimStatusBadge, StatusBadge, getDisplayStatus } from './StatusBadge';

interface AdminPanelProps {
  currentUser: StudentUser | null;
  items: LostFoundItem[];
  claims: ItemClaim[];
  onAuthSuccess: (user: StudentUser) => void;
  onApproveClaim: (claimId: string) => void;
  onRejectClaim: (claimId: string) => void;
  onSelectItem: (item: LostFoundItem) => void;
  onBackToBrowse: () => void;
}

type ConfirmAction = {
  type: 'approve' | 'reject';
  claim: ItemClaim;
  itemName: string;
} | null;

export function AdminPanel({
  currentUser,
  items,
  claims,
  onAuthSuccess,
  onApproveClaim,
  onRejectClaim,
  onSelectItem,
  onBackToBrowse,
}: AdminPanelProps) {
  const [hasAdmin, setHasAdmin] = useState(() => authService.hasAdminAccount());
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const isAuthorizedAdmin = authService.isAdmin(currentUser);

  useEffect(() => {
    setHasAdmin(authService.hasAdminAccount());
  }, [currentUser]);

  useEffect(() => {
    if (!confirmAction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmAction(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmAction]);

  const itemById = useMemo(() => {
    const map = new Map<string, LostFoundItem>();
    for (const item of items) {
      map.set(item.id, item);
    }
    return map;
  }, [items]);

  const pendingClaims = useMemo(
    () => claims.filter((c) => c.status === 'pending_verification'),
    [claims]
  );

  const approvedClaims = useMemo(
    () =>
      claims.filter((c) => c.status === 'approved' || c.status === 'returned'),
    [claims]
  );

  const rejectedClaims = useMemo(
    () => claims.filter((c) => c.status === 'rejected'),
    [claims]
  );

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const result = await authService.setupAdminAccount({
      fullName,
      email,
      collegeName: 'Campus Verification Desk',
      password,
    });
    setSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }
    setHasAdmin(true);
    onAuthSuccess(result.data);
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    const result = await authService.signIn({ email, password });
    setSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }
    if (!authService.isAdmin(result.data)) {
      await authService.signOut();
      setAuthError(
        'This account does not have administrator access. Please sign in with an admin account.'
      );
      return;
    }
    onAuthSuccess(result.data);
  };

  // Unauthorized student view
  if (currentUser && !isAuthorizedAdmin) {
    return (
      <section className="border-b border-[#20231D] bg-[#EAE9DF] py-16 sm:py-24">
        <div className="mx-auto max-w-lg px-5 sm:px-8">
          <div className="swiss-enter border border-[#20231D] bg-[#F2F1E9] p-8 text-center">
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center border border-[#20231D] bg-[#20231D] text-[#EAE9DF]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-black tracking-[-0.02em] text-[#20231D]">
              Access restricted
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#56594F]">
              The Verification Desk is only available to campus administrators. You are signed in as a student account ({currentUser.email}).
            </p>
            <button
              type="button"
              onClick={onBackToBrowse}
              className="mt-6 inline-flex h-11 items-center justify-center border border-[#20231D] bg-[#B8D957] px-6 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
            >
              Back to Browse Items
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Logged-out admin gate (first-run setup OR admin sign-in)
  if (!isAuthorizedAdmin) {
    return (
      <section className="border-b border-[#20231D] bg-[#EAE9DF] py-12 sm:py-20">
        <div className="mx-auto max-w-md px-5 sm:px-8">
          <button
            type="button"
            onClick={onBackToBrowse}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#56594F] transition-colors hover:text-[#20231D]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Browse Items</span>
          </button>

          <div className="swiss-enter mt-7 border border-[#20231D] bg-[#F2F1E9] p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center border border-[#20231D] bg-[#B8D957] text-[#20231D]">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>

            <h1 className="mt-4 font-display text-3xl font-black tracking-[-0.03em] text-[#20231D]">
              Verification Desk
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#56594F]">
              {hasAdmin
                ? 'Sign in with your administrator account to review pending claims.'
                : 'First-time setup: create the administrator account for this local preview. Once created, setup is locked.'}
            </p>

            {hasAdmin ? (
              <form
                onSubmit={handleAdminSignIn}
                noValidate
                className="mt-6 space-y-4"
              >
                <div>
                  <label
                    htmlFor="admin-login-email"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Admin email
                  </label>
                  <input
                    id="admin-login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="admin@university.edu"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-login-password"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Password
                  </label>
                  <input
                    id="admin-login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="Enter admin password"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
                {authError && (
                  <p className="text-xs font-semibold text-[#20231D] underline decoration-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-12 w-full items-center justify-center border border-[#20231D] bg-[#20231D] text-sm font-bold text-[#EAE9DF] transition-colors hover:bg-[#B8D957] hover:text-[#20231D] disabled:opacity-60"
                >
                  {submitting ? 'Signing In...' : 'Sign In as Admin'}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleAdminSetup}
                noValidate
                className="mt-6 space-y-4"
              >
                <div>
                  <label
                    htmlFor="admin-setup-name"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Admin name
                  </label>
                  <input
                    id="admin-setup-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="e.g. Campus Admin"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-setup-email"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Admin email
                  </label>
                  <input
                    id="admin-setup-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="admin@university.edu"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-setup-password"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Create password
                  </label>
                  <input
                    id="admin-setup-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="At least 8 characters"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-setup-confirm"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Confirm password
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="Re-enter password"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
                {authError && (
                  <p className="text-xs font-semibold text-[#20231D] underline decoration-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-12 w-full items-center justify-center border border-[#20231D] bg-[#B8D957] text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] disabled:opacity-60"
                >
                  {submitting ? 'Setting Up...' : 'Create Admin Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Authorized Admin Verification Desk
  return (
    <section className="border-b border-[#20231D] bg-[#EAE9DF] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#20231D]">
              Verification Desk
            </h1>
            <p className="mt-2 text-base text-[#56594F]">
              Review student ownership claims and mark verified items as returned.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToBrowse}
            className="inline-flex items-center gap-2 self-start text-sm font-medium text-[#56594F] hover:text-[#20231D] sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>View Public Listings</span>
          </button>
        </div>

        {/* 1. Pending Claims */}
        <div className="mt-10">
          <div className="flex items-center justify-between border-b border-[#20231D] pb-3">
            <h2 className="font-display text-xl font-bold text-[#20231D]">
              Pending Claims
            </h2>
            <span className="font-mono text-xs font-semibold text-[#56594F] tabular-nums">
              {pendingClaims.length}
            </span>
          </div>

          {pendingClaims.length > 0 ? (
            <div className="mt-4 space-y-4">
              {pendingClaims.map((claim) => {
                const item = itemById.get(claim.itemId);
                return (
                  <article
                    key={claim.id}
                    className="border border-[#20231D] bg-[#F2F1E9] p-5 sm:p-6"
                  >
                    <div className="grid gap-6 lg:grid-cols-12">
                      {/* Item summary */}
                      <div className="lg:col-span-5">
                        <div className="flex items-start gap-4">
                          {item && (
                            <ItemImage
                              src={item.image}
                              alt={item.imageAlt}
                              category={item.category}
                              name={item.name}
                              className="h-20 w-24 shrink-0 border border-[#C6C5BA]"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {item && (
                                <StatusBadge
                                  status={getDisplayStatus(item, claims)}
                                />
                              )}
                              <span className="text-xs text-[#56594F]">
                                {item?.category ?? 'Item'}
                              </span>
                            </div>
                            <h3 className="mt-1.5 font-display text-lg font-bold text-[#20231D]">
                              {item ? (
                                <button
                                  type="button"
                                  onClick={() => onSelectItem(item)}
                                  className="text-left hover:underline underline-offset-4"
                                >
                                  {item.name}
                                </button>
                              ) : (
                                'Unavailable item'
                              )}
                            </h3>
                            {item && (
                              <p className="mt-1 text-xs text-[#56594F]">
                                {item.status === 'found' ? 'Found' : 'Lost'} report · {item.location} · {item.date}
                              </p>
                            )}
                          </div>
                        </div>

                        {item && (
                          <div className="mt-4 border-t border-[#C6C5BA] pt-3 text-xs text-[#56594F]">
                            <p className="font-semibold text-[#20231D]">
                              Original report details
                            </p>
                            <p className="mt-1 leading-relaxed">
                              {item.description}
                            </p>
                            <p className="mt-1">
                              Reported by {item.reporterName}
                            </p>
                          </div>
                        )}

                        {item?.privateDetail && (
                          <div className="mt-3 border border-[#C6C5BA] bg-[#EAE9DF] p-3 text-xs">
                            <p className="flex items-center gap-1.5 font-semibold text-[#20231D]">
                              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              Private reference (admin only)
                            </p>
                            <p className="mt-1 text-[#56594F]">
                              {item.privateDetail}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Claimant explanation + actions */}
                      <div className="flex flex-col justify-between border-t border-[#C6C5BA] pt-5 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                        <div className="space-y-3 text-sm">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div>
                              <p className="font-bold text-[#20231D]">
                                {claim.fullName}
                              </p>
                              <p className="text-xs text-[#56594F]">
                                {claim.collegeEmail}
                              </p>
                            </div>
                            <span className="font-mono text-xs text-[#56594F] tabular-nums">
                              Submitted {claim.submittedAt}
                            </span>
                          </div>

                          <div className="border-t border-[#DCDCD2] pt-3">
                            <p className="text-xs font-semibold text-[#56594F]">
                              Item description from claimant
                            </p>
                            <p className="mt-1 leading-relaxed text-[#20231D]">
                              {claim.itemDescription}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-[#56594F]">
                              Identifying detail
                            </p>
                            <p className="mt-1 leading-relaxed text-[#20231D]">
                              {claim.identifyingDetail}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'approve',
                                claim,
                                itemName: item?.name ?? 'this item',
                              })
                            }
                            className="inline-flex h-11 items-center justify-center gap-2 border border-[#20231D] bg-[#B8D957] px-5 text-xs font-bold tracking-[0.04em] text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
                          >
                            <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                            APPROVE CLAIM
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'reject',
                                claim,
                                itemName: item?.name ?? 'this item',
                              })
                            }
                            className="inline-flex h-11 items-center justify-center gap-2 border border-[#20231D] bg-[#EAE9DF] px-5 text-xs font-bold tracking-[0.04em] text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
                          >
                            <X className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                            REJECT CLAIM
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 border border-[#C6C5BA] bg-[#F2F1E9] px-6 py-10 text-center">
              <p className="font-display text-base font-bold text-[#20231D]">
                No pending claims to review.
              </p>
              <p className="mt-1 text-sm text-[#56594F]">
                New student claims will appear here automatically.
              </p>
            </div>
          )}
        </div>

        {/* 2. Approved Claims */}
        <div className="mt-12">
          <div className="flex items-center justify-between border-b border-[#20231D] pb-3">
            <h2 className="font-display text-xl font-bold text-[#20231D]">
              Approved Claims
            </h2>
            <span className="font-mono text-xs font-semibold text-[#56594F] tabular-nums">
              {approvedClaims.length}
            </span>
          </div>

          {approvedClaims.length > 0 ? (
            <ul className="mt-4 divide-y divide-[#C6C5BA] border border-[#20231D] bg-[#F2F1E9]">
              {approvedClaims.map((claim) => {
                const item = itemById.get(claim.itemId);
                return (
                  <li
                    key={claim.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      {item && (
                        <ItemImage
                          src={item.image}
                          alt={item.imageAlt}
                          category={item.category}
                          name={item.name}
                          className="h-12 w-16 shrink-0 border border-[#C6C5BA]"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#20231D]">
                          {item?.name ?? 'Unavailable item'}
                        </p>
                        <p className="truncate text-xs text-[#56594F]">
                          {claim.fullName} · {claim.collegeEmail}
                          {claim.reviewedAt ? ` · Approved ${claim.reviewedAt}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <ClaimStatusBadge status={claim.status} />
                      <StatusBadge status="returned" />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 border border-[#C6C5BA] bg-[#F2F1E9] px-5 py-6 text-sm text-[#56594F]">
              No approved claims yet.
            </p>
          )}
        </div>

        {/* 3. Rejected Claims */}
        <div className="mt-12">
          <div className="flex items-center justify-between border-b border-[#20231D] pb-3">
            <h2 className="font-display text-xl font-bold text-[#20231D]">
              Rejected Claims
            </h2>
            <span className="font-mono text-xs font-semibold text-[#56594F] tabular-nums">
              {rejectedClaims.length}
            </span>
          </div>

          {rejectedClaims.length > 0 ? (
            <ul className="mt-4 divide-y divide-[#C6C5BA] border border-[#20231D] bg-[#F2F1E9]">
              {rejectedClaims.map((claim) => {
                const item = itemById.get(claim.itemId);
                return (
                  <li
                    key={claim.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      {item && (
                        <ItemImage
                          src={item.image}
                          alt={item.imageAlt}
                          category={item.category}
                          name={item.name}
                          className="h-12 w-16 shrink-0 border border-[#C6C5BA]"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#20231D]">
                          {item?.name ?? 'Unavailable item'}
                        </p>
                        <p className="truncate text-xs text-[#56594F]">
                          {claim.fullName} · {claim.collegeEmail}
                          {claim.reviewedAt ? ` · Rejected ${claim.reviewedAt}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <ClaimStatusBadge status={claim.status} />
                      {item && (
                        <StatusBadge status={getDisplayStatus(item, claims)} />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 border border-[#C6C5BA] bg-[#F2F1E9] px-5 py-6 text-sm text-[#56594F]">
              No rejected claims yet.
            </p>
          )}
        </div>
      </div>

      {/* Confirmation dialog */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231D]/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="drawer-enter w-full max-w-md border border-[#20231D] bg-[#EAE9DF] p-6 text-[#20231D]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="confirm-action-title"
              className="font-display text-xl font-black"
            >
              {confirmAction.type === 'approve'
                ? 'Approve this claim?'
                : 'Reject this claim?'}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#56594F]">
              {confirmAction.type === 'approve' ? (
                <>
                  Approving <strong className="text-[#20231D]">{confirmAction.claim.fullName}&apos;s</strong> claim for{' '}
                  <strong className="text-[#20231D]">{confirmAction.itemName}</strong> will mark the item as{' '}
                  <strong className="text-[#20231D]">Returned</strong>, resolve the listing, and block any further claims on it.
                </>
              ) : (
                <>
                  Rejecting <strong className="text-[#20231D]">{confirmAction.claim.fullName}&apos;s</strong> claim for{' '}
                  <strong className="text-[#20231D]">{confirmAction.itemName}</strong> will keep the item available for other valid claims.
                </>
              )}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="inline-flex h-10 items-center justify-center border border-[#20231D] bg-[#EAE9DF] px-4 text-sm font-semibold text-[#20231D] hover:bg-[#E0DFD4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction.type === 'approve') {
                    onApproveClaim(confirmAction.claim.id);
                  } else {
                    onRejectClaim(confirmAction.claim.id);
                  }
                  setConfirmAction(null);
                }}
                className={`inline-flex h-10 items-center justify-center border border-[#20231D] px-5 text-sm font-bold transition-colors ${
                  confirmAction.type === 'approve'
                    ? 'bg-[#B8D957] text-[#20231D] hover:bg-[#20231D] hover:text-[#EAE9DF]'
                    : 'bg-[#20231D] text-[#EAE9DF] hover:bg-[#353930]'
                }`}
              >
                {confirmAction.type === 'approve'
                  ? 'Confirm Approve'
                  : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
