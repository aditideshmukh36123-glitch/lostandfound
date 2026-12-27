import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  MapPin,
  Tag,
  User,
} from 'lucide-react';
import type {
  FoundResponse,
  ItemClaim,
  ListingStatus,
  LostFoundItem,
  StudentUser,
} from '../types';
import { ItemImage } from './ItemImage';
import { ClaimStatusBadge, StatusBadge } from './StatusBadge';

interface ItemDetailPageProps {
  item: LostFoundItem;
  displayStatus: ListingStatus;
  claims: ItemClaim[];
  responses: FoundResponse[];
  currentUser: StudentUser | null;
  onRequireAuth: (message: string) => void;
  onBackToBrowse: () => void;
  onSubmitClaim: (claim: ItemClaim) => void;
  onSubmitFoundResponse: (response: FoundResponse) => void;
}

interface ClaimFormErrors {
  fullName?: string;
  collegeEmail?: string;
  itemDescription?: string;
  identifyingDetail?: string;
}

interface ResponseFormErrors {
  foundLocation?: string;
  details?: string;
  contactEmail?: string;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function formatToday(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ItemDetailPage({
  item,
  displayStatus,
  claims,
  responses,
  currentUser,
  onRequireAuth,
  onBackToBrowse,
  onSubmitClaim,
  onSubmitFoundResponse,
}: ItemDetailPageProps) {
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [responseSuccess, setResponseSuccess] = useState(false);

  // Claim form state (for FOUND items)
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [collegeEmail, setCollegeEmail] = useState(currentUser?.email ?? '');
  const [itemDescription, setItemDescription] = useState('');
  const [identifyingDetail, setIdentifyingDetail] = useState('');
  const [claimErrors, setClaimErrors] = useState<ClaimFormErrors>({});

  // Found response form state (for LOST items)
  const [foundLocation, setFoundLocation] = useState('');
  const [details, setDetails] = useState('');
  const [contactEmail, setContactEmail] = useState(currentUser?.email ?? '');
  const [responseErrors, setResponseErrors] = useState<ResponseFormErrors>({});

  useEffect(() => {
    setShowClaimForm(false);
    setShowResponseForm(false);
    setClaimSuccess(false);
    setResponseSuccess(false);
    setFullName(currentUser?.fullName ?? '');
    setCollegeEmail(currentUser?.email ?? '');
    setItemDescription('');
    setIdentifyingDetail('');
    setClaimErrors({});
    setFoundLocation('');
    setDetails('');
    setContactEmail(currentUser?.email ?? '');
    setResponseErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [item.id, currentUser?.id, currentUser?.fullName, currentUser?.email]);

  const isFoundListing = item.status === 'found';
  const isReturned = displayStatus === 'returned';
  const latestClaim = claims.length > 0 ? claims[0] : null;
  const latestResponse = responses.length > 0 ? responses[0] : null;
  const hasPendingClaimByUser = claims.some(
    (c) => c.status === 'pending_verification'
  );

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth('Please sign in to submit a claim.');
      return;
    }
    if (isReturned || hasPendingClaimByUser) {
      return;
    }

    const nextErrors: ClaimFormErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!collegeEmail.trim()) {
      nextErrors.collegeEmail = 'Please enter your college email.';
    } else if (!isValidEmail(collegeEmail)) {
      nextErrors.collegeEmail = 'Please enter a valid email address.';
    }
    if (!itemDescription.trim()) {
      nextErrors.itemDescription = 'Please describe the item you believe is yours.';
    }
    if (!identifyingDetail.trim()) {
      nextErrors.identifyingDetail =
        'Please share a detail that shows this item belongs to you.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setClaimErrors(nextErrors);
      return;
    }

    const newClaim: ItemClaim = {
      id: `claim-${Date.now()}`,
      userId: currentUser.id,
      itemId: item.id,
      fullName: fullName.trim(),
      collegeEmail: collegeEmail.trim(),
      itemDescription: itemDescription.trim(),
      identifyingDetail: identifyingDetail.trim(),
      status: 'pending_verification',
      submittedAt: formatToday(),
    };

    onSubmitClaim(newClaim);
    setClaimErrors({});
    setShowClaimForm(false);
    setClaimSuccess(true);
    setItemDescription('');
    setIdentifyingDetail('');
  };

  const handleResponseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth('Please sign in to report a found item.');
      return;
    }

    const nextErrors: ResponseFormErrors = {};

    if (!foundLocation.trim()) {
      nextErrors.foundLocation = 'Please enter where you found the item.';
    }
    if (!details.trim()) {
      nextErrors.details = 'Please add any helpful details about the item.';
    }
    if (!contactEmail.trim()) {
      nextErrors.contactEmail = 'Please enter your contact email.';
    } else if (!isValidEmail(contactEmail)) {
      nextErrors.contactEmail = 'Please enter a valid email address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setResponseErrors(nextErrors);
      return;
    }

    const newResponse: FoundResponse = {
      id: `response-${Date.now()}`,
      userId: currentUser.id,
      itemId: item.id,
      foundLocation: foundLocation.trim(),
      details: details.trim(),
      contactEmail: contactEmail.trim(),
      submittedAt: formatToday(),
    };

    onSubmitFoundResponse(newResponse);
    setResponseErrors({});
    setShowResponseForm(false);
    setResponseSuccess(true);
    setFoundLocation('');
    setDetails('');
  };

  return (
    <section className="border-b border-[#20231D] bg-[#EAE9DF] py-10 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Back to browse action */}
        <button
          type="button"
          onClick={onBackToBrowse}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#56594F] transition-colors hover:text-[#20231D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Browse Items</span>
        </button>

        {/* Main details card */}
        <div className="swiss-enter mt-7 border border-[#20231D] bg-[#F2F1E9]">
          <div className="grid lg:grid-cols-12">
            {/* Photograph */}
            <div className="border-b border-[#20231D] bg-[#E5E4DA] lg:col-span-5 lg:border-b-0 lg:border-r">
              <ItemImage
                src={item.image}
                alt={item.imageAlt}
                category={item.category}
                name={item.name}
                className="aspect-[4/3] h-full w-full lg:min-h-[340px]"
              />
            </div>

            {/* Public item details (privateDetail and contactEmail are never rendered) */}
            <div className="flex flex-col p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={displayStatus} size="md" />
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#56594F]">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.category}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl sm:text-4xl font-black leading-tight tracking-[-0.03em] text-[#20231D]">
                {item.name}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-[#20231D]/85">
                {item.description}
              </p>

              {/* Metadata table with thin hairline dividers */}
              <dl className="mt-6 divide-y divide-[#C6C5BA] border-y border-[#C6C5BA] text-sm">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-[#56594F]">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Location</span>
                  </dt>
                  <dd className="text-right font-medium text-[#20231D]">
                    {item.location}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-[#56594F]">
                    <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Date reported</span>
                  </dt>
                  <dd className="font-medium text-[#20231D] tabular-nums">
                    {item.date}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-[#56594F]">
                    <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Reported by</span>
                  </dt>
                  <dd className="font-medium text-[#20231D]">
                    {item.reporterName || 'Campus member'}
                  </dd>
                </div>
              </dl>

              {/* Prominent contextual action */}
              <div className="mt-7 pt-1">
                {isReturned ? (
                  <div className="border border-[#56594F] bg-[#E0DFD4] px-4 py-3 text-sm font-medium text-[#20231D]">
                    This item has been returned and resolved. No further claims can be submitted.
                  </div>
                ) : isFoundListing ? (
                  hasPendingClaimByUser ? (
                    <div className="border border-[#20231D] bg-[#EAE9DF] px-4 py-3 text-sm font-medium text-[#20231D]">
                      Your claim is currently under review (Pending Verification).
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          onRequireAuth('Please sign in to submit a claim.');
                          return;
                        }
                        setShowClaimForm(true);
                        setClaimSuccess(false);
                      }}
                      className="inline-flex h-13 w-full items-center justify-center border border-[#20231D] bg-[#B8D957] px-6 text-sm font-bold tracking-[0.04em] text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] sm:w-auto"
                    >
                      THIS IS MY ITEM
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        onRequireAuth('Please sign in to report a found item.');
                        return;
                      }
                      setShowResponseForm(true);
                      setResponseSuccess(false);
                    }}
                    className="inline-flex h-13 w-full items-center justify-center border border-[#20231D] bg-[#20231D] px-6 text-sm font-bold tracking-[0.04em] text-[#EAE9DF] transition-colors hover:bg-[#B8D957] hover:text-[#20231D] sm:w-auto"
                  >
                    I FOUND THIS ITEM
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Claim success confirmation */}
        {claimSuccess && (
          <div
            role="status"
            className="swiss-enter mt-6 border border-[#20231D] bg-[#B8D957] p-6 text-[#20231D]"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center border border-[#20231D] bg-[#EAE9DF]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-bold">
                  Your claim has been submitted successfully.
                </p>
                <p className="mt-1 text-sm text-[#20231D]/85">
                  This item is now marked as <strong>Pending Verification</strong>. It will only be marked as returned after ownership is confirmed.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Found response success confirmation */}
        {responseSuccess && (
          <div
            role="status"
            className="swiss-enter mt-6 border border-[#20231D] bg-[#B8D957] p-6 text-[#20231D]"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center border border-[#20231D] bg-[#EAE9DF]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-bold">
                  Thank you — your update has been saved.
                </p>
                <p className="mt-1 text-sm text-[#20231D]/85">
                  Your response is linked to this lost report and saved under My Reports.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Claim Form (for FOUND listings) */}
        {showClaimForm && isFoundListing && !isReturned && (
          <div className="swiss-enter mt-6 border border-[#20231D] bg-[#F2F1E9]">
            <div className="flex items-center justify-between gap-4 border-b border-[#20231D] px-6 py-4 sm:px-8">
              <div>
                <h2 className="font-display text-xl font-bold text-[#20231D]">
                  Claim this item
                </h2>
                <p className="mt-0.5 text-sm text-[#56594F]">
                  Share a few details so the finder can confirm it belongs to you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowClaimForm(false)}
                className="text-xs font-semibold text-[#56594F] underline underline-offset-4 hover:text-[#20231D] shrink-0"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={handleClaimSubmit}
              noValidate
              className="space-y-5 p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="claim-full-name"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Full name <span className="text-[#56594F]">*</span>
                  </label>
                  <input
                    id="claim-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (claimErrors.fullName) {
                        setClaimErrors((prev) => ({ ...prev, fullName: undefined }));
                      }
                    }}
                    placeholder="e.g. Jordan Patel"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                  {claimErrors.fullName && (
                    <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                      {claimErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="claim-college-email"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    College email <span className="text-[#56594F]">*</span>
                  </label>
                  <input
                    id="claim-college-email"
                    type="email"
                    value={collegeEmail}
                    onChange={(e) => {
                      setCollegeEmail(e.target.value);
                      if (claimErrors.collegeEmail) {
                        setClaimErrors((prev) => ({
                          ...prev,
                          collegeEmail: undefined,
                        }));
                      }
                    }}
                    placeholder="you@university.edu"
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                  {claimErrors.collegeEmail && (
                    <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                      {claimErrors.collegeEmail}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="claim-item-description"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Describe the item you believe belongs to you{' '}
                  <span className="text-[#56594F]">*</span>
                </label>
                <textarea
                  id="claim-item-description"
                  rows={3}
                  value={itemDescription}
                  onChange={(e) => {
                    setItemDescription(e.target.value);
                    if (claimErrors.itemDescription) {
                      setClaimErrors((prev) => ({
                        ...prev,
                        itemDescription: undefined,
                      }));
                    }
                  }}
                  placeholder="Describe its appearance, contents, or when you last had it."
                  className="mt-1.5 w-full resize-none border border-[#20231D] bg-[#EAE9DF] p-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {claimErrors.itemDescription && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {claimErrors.itemDescription}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="claim-identifying-detail"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  What makes this item identifiable as yours?{' '}
                  <span className="text-[#56594F]">*</span>
                </label>
                <textarea
                  id="claim-identifying-detail"
                  rows={2}
                  value={identifyingDetail}
                  onChange={(e) => {
                    setIdentifyingDetail(e.target.value);
                    if (claimErrors.identifyingDetail) {
                      setClaimErrors((prev) => ({
                        ...prev,
                        identifyingDetail: undefined,
                      }));
                    }
                  }}
                  placeholder="e.g. Initials inside, sticker, keychain mark, or wallpaper."
                  className="mt-1.5 w-full resize-none border border-[#20231D] bg-[#EAE9DF] p-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {claimErrors.identifyingDetail && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {claimErrors.identifyingDetail}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#56594F]">
                  Submitting a claim sets the status to Pending Verification.
                </p>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center border border-[#20231D] bg-[#B8D957] px-6 text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] whitespace-nowrap shrink-0"
                >
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Found Item Response Form (for LOST listings) */}
        {showResponseForm && !isFoundListing && !isReturned && (
          <div className="swiss-enter mt-6 border border-[#20231D] bg-[#F2F1E9]">
            <div className="flex items-center justify-between gap-4 border-b border-[#20231D] px-6 py-4 sm:px-8">
              <div>
                <h2 className="font-display text-xl font-bold text-[#20231D]">
                  I found this item
                </h2>
                <p className="mt-0.5 text-sm text-[#56594F]">
                  Let the owner know where you found it and how to reach you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResponseForm(false)}
                className="text-xs font-semibold text-[#56594F] underline underline-offset-4 hover:text-[#20231D] shrink-0"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={handleResponseSubmit}
              noValidate
              className="space-y-5 p-6 sm:p-8"
            >
              <div>
                <label
                  htmlFor="response-location"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Where did you find it?{' '}
                  <span className="text-[#56594F]">*</span>
                </label>
                <input
                  id="response-location"
                  type="text"
                  value={foundLocation}
                  onChange={(e) => {
                    setFoundLocation(e.target.value);
                    if (responseErrors.foundLocation) {
                      setResponseErrors((prev) => ({
                        ...prev,
                        foundLocation: undefined,
                      }));
                    }
                  }}
                  placeholder="e.g. Left with the Science Library front desk"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {responseErrors.foundLocation && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {responseErrors.foundLocation}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="response-details"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Additional details <span className="text-[#56594F]">*</span>
                </label>
                <textarea
                  id="response-details"
                  rows={3}
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    if (responseErrors.details) {
                      setResponseErrors((prev) => ({
                        ...prev,
                        details: undefined,
                      }));
                    }
                  }}
                  placeholder="Share its condition, pickup desk hours, or any helpful note."
                  className="mt-1.5 w-full resize-none border border-[#20231D] bg-[#EAE9DF] p-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {responseErrors.details && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {responseErrors.details}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="response-email"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Contact email <span className="text-[#56594F]">*</span>
                </label>
                <input
                  id="response-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    if (responseErrors.contactEmail) {
                      setResponseErrors((prev) => ({
                        ...prev,
                        contactEmail: undefined,
                      }));
                    }
                  }}
                  placeholder="you@university.edu"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {responseErrors.contactEmail && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {responseErrors.contactEmail}
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center border border-[#20231D] bg-[#20231D] px-6 text-sm font-bold text-[#EAE9DF] transition-colors hover:bg-[#B8D957] hover:text-[#20231D] whitespace-nowrap shrink-0"
                >
                  Send Update
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Saved Claim Status Summary (does not expose private details) */}
        {!claimSuccess && latestClaim && (
          <div className="mt-6 border border-[#C6C5BA] bg-[#F2F1E9] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-[#20231D]">
                Claim submitted for this item
              </p>
              <ClaimStatusBadge status={latestClaim.status} />
            </div>
            <p className="mt-2 text-sm text-[#56594F]">
              Submitted by {latestClaim.fullName} on {latestClaim.submittedAt}.{' '}
              {claims.length > 1
                ? `${claims.length} total claims recorded for review.`
                : 'Awaiting owner verification before this item is marked returned.'}
            </p>
          </div>
        )}

        {/* Saved Found Response Summary */}
        {!responseSuccess && latestResponse && (
          <div className="mt-6 border border-[#C6C5BA] bg-[#F2F1E9] p-5 sm:p-6">
            <p className="text-sm font-bold text-[#20231D]">
              Found item response recorded
            </p>
            <p className="mt-2 text-sm text-[#56594F]">
              Reported found at <strong className="text-[#20231D]">{latestResponse.foundLocation}</strong> on {latestResponse.submittedAt}.{' '}
              {responses.length > 1
                ? `(${responses.length} updates total.)`
                : ''}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
