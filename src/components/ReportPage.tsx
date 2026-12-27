import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Lock,
  Trash2,
} from 'lucide-react';
import { ITEM_CATEGORIES } from '../types';
import type {
  ItemCategory,
  ItemStatus,
  LostFoundItem,
  StudentUser,
} from '../types';

interface ReportPageProps {
  currentUser: StudentUser;
  initialStatus?: ItemStatus | null;
  onBackToBrowse: () => void;
  onSubmitReport: (item: LostFoundItem) => void;
}

interface FormErrors {
  name?: string;
  description?: string;
  location?: string;
  date?: string;
  email?: string;
  photo?: string;
}

function getTodayDateInputValue(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ReportPage({
  currentUser,
  initialStatus = null,
  onBackToBrowse,
  onSubmitReport,
}: ReportPageProps) {
  const [reportType, setReportType] = useState<ItemStatus | null>(initialStatus);
  const [submittedItem, setSubmittedItem] = useState<LostFoundItem | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('ID Card');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(getTodayDateInputValue);
  const [contactEmail, setContactEmail] = useState(currentUser.email);
  const [privateDetail, setPrivateDetail] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoFileName, setPhotoFileName] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setReportType(initialStatus);
    setSubmittedItem(null);
    setErrors({});
  }, [initialStatus]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [reportType, submittedItem]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Please choose an image file (JPG, PNG, or WebP).',
      }));
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Image must be 4 MB or smaller.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setPhotoFileName(file.name);
        setErrors((prev) => ({ ...prev, photo: undefined }));
      }
    };
    reader.onerror = () => {
      setErrors((prev) => ({
        ...prev,
        photo: 'Could not read that image. Please try another file.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl(undefined);
    setPhotoFileName('');
    setErrors((prev) => ({ ...prev, photo: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Please enter the item name.';
    if (!description.trim()) next.description = 'Please add a short description.';
    if (!location.trim()) {
      next.location =
        reportType === 'lost'
          ? 'Please enter where you last saw it.'
          : 'Please enter where you found it.';
    }
    if (!date) next.date = 'Please select a date.';
    const emailTrimmed = contactEmail.trim();
    if (!emailTrimmed) {
      next.email = 'Please enter your contact email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      next.email = 'Please enter a valid email address.';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportType) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const newItem: LostFoundItem = {
      id: `report-${Date.now()}`,
      userId: currentUser.id,
      name: name.trim(),
      category,
      status: reportType,
      location: location.trim(),
      date: formatReadableDate(date),
      description: description.trim(),
      image: photoDataUrl,
      imageAlt: `${name.trim()} photo`,
      reporterName: currentUser.fullName,
      contactEmail: contactEmail.trim(),
      privateDetail:
        reportType === 'found' && privateDetail.trim()
          ? privateDetail.trim()
          : undefined,
      userSubmitted: true,
    };

    onSubmitReport(newItem);
    setSubmittedItem(newItem);
  };

  const handleReportAnother = () => {
    setReportType(null);
    setSubmittedItem(null);
    setName('');
    setCategory('ID Card');
    setDescription('');
    setLocation('');
    setDate(getTodayDateInputValue());
    setContactEmail('');
    setPrivateDetail('');
    handleRemovePhoto();
    setErrors({});
  };

  // Success confirmation state
  if (submittedItem) {
    const isFound = submittedItem.status === 'found';
    return (
      <section className="border-b border-[#20231D] bg-[#EAE9DF] py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <div className="swiss-enter border border-[#20231D] bg-[#F2F1E9] p-6 sm:p-10">
            <div className="inline-flex h-11 w-11 items-center justify-center border border-[#20231D] bg-[#B8D957] text-[#20231D]">
              <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
            </div>

            <h1 className="mt-5 font-display text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#20231D]">
              Report submitted
            </h1>
            <p className="mt-2.5 text-base text-[#56594F]">
              Your {isFound ? 'found' : 'lost'} item listing is now live in Browse Items and saved to My Reports.
            </p>

            {/* Clean summary */}
            <div className="mt-7 border border-[#C6C5BA] bg-[#EAE9DF] p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {submittedItem.image && (
                  <img
                    src={submittedItem.image}
                    alt={submittedItem.imageAlt}
                    className="h-24 w-28 shrink-0 border border-[#C6C5BA] object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        isFound
                          ? 'bg-[#B8D957] text-[#20231D]'
                          : 'bg-[#20231D] text-[#EAE9DF]'
                      }`}
                    >
                      {isFound ? 'Found' : 'Lost'}
                    </span>
                    <span className="text-xs text-[#56594F]">
                      {submittedItem.category}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-lg font-bold text-[#20231D]">
                    {submittedItem.name}
                  </p>
                  <p className="mt-1 text-sm text-[#56594F]">
                    {submittedItem.location} · {submittedItem.date}
                  </p>
                  {submittedItem.privateDetail && (
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#56594F]">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Private identifying detail saved (hidden from public listing).
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onBackToBrowse}
                className="inline-flex h-12 items-center justify-center border border-[#20231D] bg-[#B8D957] px-6 text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
              >
                Browse Items
              </button>
              <button
                type="button"
                onClick={handleReportAnother}
                className="inline-flex h-12 items-center justify-center border border-[#20231D] bg-[#EAE9DF] px-6 text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#E0DFD4]"
              >
                Report Another Item
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-b border-[#20231D] bg-[#EAE9DF] py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        {/* Top back navigation + step indicator */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToBrowse}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#56594F] transition-colors hover:text-[#20231D]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Browse Items</span>
          </button>

          <span className="font-mono text-xs text-[#56594F] tabular-nums">
            {reportType ? 'Step 2 of 2' : 'Step 1 of 2'}
          </span>
        </div>

        {/* Step 1: Select report type */}
        {!reportType ? (
          <div className="swiss-enter mt-8">
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#20231D]">
              What would you like to report?
            </h1>
            <p className="mt-2.5 text-base text-[#56594F]">
              Choose one option below to continue.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setReportType('lost')}
                className="group flex min-h-44 flex-col justify-between border border-[#20231D] bg-[#20231D] p-7 text-left text-[#EAE9DF] transition-colors hover:bg-[#353930] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE9DF]"
              >
                <span className="text-xs font-semibold uppercase tracking-widest text-[#EAE9DF]/70">
                  Option 1
                </span>
                <div>
                  <span className="block font-display text-2xl font-black tracking-[-0.02em]">
                    I LOST SOMETHING
                  </span>
                  <span className="mt-2 block text-sm text-[#EAE9DF]/80">
                    Share details so someone who finds it can reach you.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setReportType('found')}
                className="group flex min-h-44 flex-col justify-between border border-[#20231D] bg-[#B8D957] p-7 text-left text-[#20231D] transition-colors hover:bg-[#A9CB46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20231D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE9DF]"
              >
                <span className="text-xs font-semibold uppercase tracking-widest text-[#20231D]/70">
                  Option 2
                </span>
                <div>
                  <span className="block font-display text-2xl font-black tracking-[-0.02em]">
                    I FOUND SOMETHING
                  </span>
                  <span className="mt-2 block text-sm text-[#20231D]/85">
                    Post an item you found to help return it to its owner.
                  </span>
                </div>
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Reporting form */
          <div className="swiss-enter mt-8 border border-[#20231D] bg-[#F2F1E9]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#20231D] px-6 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                    reportType === 'found'
                      ? 'bg-[#B8D957] text-[#20231D]'
                      : 'bg-[#20231D] text-[#EAE9DF]'
                  }`}
                >
                  {reportType === 'found' ? 'Found Item' : 'Lost Item'}
                </span>
                <h1 className="font-display text-lg font-bold text-[#20231D]">
                  Item details
                </h1>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReportType(null);
                  setErrors({});
                }}
                className="text-xs font-semibold text-[#56594F] underline underline-offset-4 hover:text-[#20231D]"
              >
                Change type
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6 sm:p-8">
              {/* Item name */}
              <div>
                <label
                  htmlFor="report-item-name"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Item name <span className="text-[#56594F]">*</span>
                </label>
                <input
                  id="report-item-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  placeholder="e.g. Black leather wallet, silver keys"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Category + Date row */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="report-item-category"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Category <span className="text-[#56594F]">*</span>
                  </label>
                  <select
                    id="report-item-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ItemCategory)}
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3 text-sm text-[#20231D] focus:bg-[#F7F6F0] focus:outline-none"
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
                    htmlFor="report-item-date"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Date <span className="text-[#56594F]">*</span>
                  </label>
                  <input
                    id="report-item-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      clearFieldError('date');
                    }}
                    className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                  {errors.date && (
                    <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                      {errors.date}
                    </p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div>
                <label
                  htmlFor="report-item-location"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  {reportType === 'lost'
                    ? 'Where was it lost?'
                    : 'Where was it found?'}{' '}
                  <span className="text-[#56594F]">*</span>
                </label>
                <input
                  id="report-item-location"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    clearFieldError('location');
                  }}
                  placeholder={
                    reportType === 'lost'
                      ? 'e.g. Science Library, 2nd floor study tables'
                      : 'e.g. Engineering Hall lobby, near the stairs'
                  }
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {errors.location && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {errors.location}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="report-item-description"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Description <span className="text-[#56594F]">*</span>
                </label>
                <textarea
                  id="report-item-description"
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    clearFieldError('description');
                  }}
                  placeholder="Include color, brand, size, or anything easy to recognize."
                  className="mt-1.5 w-full resize-none border border-[#20231D] bg-[#EAE9DF] p-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {errors.description && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Private identifying detail — FOUND reports only */}
              {reportType === 'found' && (
                <div className="border border-[#C6C5BA] bg-[#EAE9DF] p-4">
                  <label
                    htmlFor="report-private-detail"
                    className="flex items-center gap-2 text-sm font-semibold text-[#20231D]"
                  >
                    <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Private identifying detail</span>
                    <span className="text-xs font-normal text-[#56594F]">
                      (optional)
                    </span>
                  </label>
                  <p className="mt-1 text-xs leading-relaxed text-[#56594F]">
                    This is never shown publicly. Use it to verify the real owner before returning the item.
                  </p>
                  <input
                    id="report-private-detail"
                    type="text"
                    value={privateDetail}
                    onChange={(e) => setPrivateDetail(e.target.value)}
                    placeholder="e.g. Lock screen photo, name inside wallet, sticker on bottom"
                    className="mt-2.5 h-11 w-full border border-[#20231D] bg-[#F2F1E9] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                  />
                </div>
              )}

              {/* Optional photograph upload with preview */}
              <div>
                <label
                  htmlFor="report-item-photo"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Photograph{' '}
                  <span className="text-xs font-normal text-[#56594F]">
                    (optional)
                  </span>
                </label>

                <input
                  ref={fileInputRef}
                  id="report-item-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />

                {photoDataUrl ? (
                  <div className="mt-1.5 flex items-center justify-between gap-4 border border-[#20231D] bg-[#EAE9DF] p-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <img
                        src={photoDataUrl}
                        alt="Uploaded item preview"
                        className="h-16 w-20 shrink-0 border border-[#C6C5BA] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#20231D]">
                          {photoFileName}
                        </p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-0.5 text-xs font-semibold text-[#56594F] underline underline-offset-2 hover:text-[#20231D]"
                        >
                          Replace photo
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      aria-label="Remove uploaded photo"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#C6C5BA] text-[#20231D] hover:border-[#20231D] hover:bg-[#E0DFD4]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1.5 flex w-full items-center justify-center gap-2.5 border border-dashed border-[#20231D] bg-[#EAE9DF] px-4 py-6 text-sm font-medium text-[#20231D] transition-colors hover:bg-[#E0DFD4]"
                  >
                    <ImagePlus className="h-4 w-4 shrink-0 text-[#56594F]" aria-hidden="true" />
                    <span>Upload a photo (JPG, PNG, or WebP)</span>
                  </button>
                )}

                {errors.photo && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {errors.photo}
                  </p>
                )}
              </div>

              {/* Contact email */}
              <div>
                <label
                  htmlFor="report-item-email"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  Contact email <span className="text-[#56594F]">*</span>
                </label>
                <input
                  id="report-item-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="you@university.edu"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center border border-[#20231D] bg-[#B8D957] text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] active:translate-y-px"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
