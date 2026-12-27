import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { LoginPage, SignupPage } from './components/AuthPages';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { ItemDetailPage } from './components/ItemDetailPage';
import { ItemsGrid } from './components/ItemsGrid';
import { MyActivityPage } from './components/MyActivityPage';
import { Navbar } from './components/Navbar';
import { ReportPage } from './components/ReportPage';
import { getDisplayStatus } from './components/StatusBadge';
import { INITIAL_ITEMS } from './data/items';
import { authService } from './services/authService';
import type {
  ActiveSection,
  BrowseFilter,
  FoundResponse,
  ItemClaim,
  ItemResolutionRecord,
  ItemStatus,
  LostFoundItem,
  StudentUser,
} from './types';

const STORAGE_REPORTS_KEY = 'found_submitted_reports_v1';
const STORAGE_CLAIMS_KEY = 'found_claims_v1';
const STORAGE_RESPONSES_KEY = 'found_responses_v1';
const STORAGE_RESOLUTIONS_KEY = 'found_item_resolutions_v1';

type PendingAction =
  | { type: 'report'; initialStatus: ItemStatus | null }
  | { type: 'reports' }
  | { type: 'detail'; itemId: string }
  | null;

function loadArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function formatToday(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function isAdminHash(): boolean {
  return window.location.hash.toLowerCase() === '#admin';
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(() =>
    authService.getSession()
  );
  const [submittedReports, setSubmittedReports] = useState<LostFoundItem[]>(() =>
    loadArray<LostFoundItem>(STORAGE_REPORTS_KEY)
  );
  const [claims, setClaims] = useState<ItemClaim[]>(() =>
    loadArray<ItemClaim>(STORAGE_CLAIMS_KEY)
  );
  const [foundResponses, setFoundResponses] = useState<FoundResponse[]>(() =>
    loadArray<FoundResponse>(STORAGE_RESPONSES_KEY)
  );
  const [resolutions, setResolutions] = useState<ItemResolutionRecord[]>(() =>
    loadArray<ItemResolutionRecord>(STORAGE_RESOLUTIONS_KEY)
  );

  const [activeSection, setActiveSection] = useState<ActiveSection>(() =>
    isAdminHash() ? 'admin' : 'home'
  );
  const [browseFilter, setBrowseFilter] = useState<BrowseFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [reportInitialStatus, setReportInitialStatus] =
    useState<ItemStatus | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_REPORTS_KEY,
        JSON.stringify(submittedReports)
      );
    } catch {
      // If storage quota is full (e.g. large photos), keep items in memory state.
    }
  }, [submittedReports]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CLAIMS_KEY, JSON.stringify(claims));
    } catch {
      // Ignore storage write errors.
    }
  }, [claims]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_RESPONSES_KEY,
        JSON.stringify(foundResponses)
      );
    } catch {
      // Ignore storage write errors.
    }
  }, [foundResponses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_RESOLUTIONS_KEY,
        JSON.stringify(resolutions)
      );
    } catch {
      // Ignore storage write errors.
    }
  }, [resolutions]);

  // Keep #admin URL route strictly gated through AdminPanel.
  useEffect(() => {
    const handleHashChange = () => {
      if (isAdminHash()) {
        setActiveSection('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Keep state synced if localStorage changes in another tab.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_REPORTS_KEY) {
        setSubmittedReports(loadArray<LostFoundItem>(STORAGE_REPORTS_KEY));
      } else if (event.key === STORAGE_CLAIMS_KEY) {
        setClaims(loadArray<ItemClaim>(STORAGE_CLAIMS_KEY));
      } else if (event.key === STORAGE_RESPONSES_KEY) {
        setFoundResponses(loadArray<FoundResponse>(STORAGE_RESPONSES_KEY));
      } else if (event.key === STORAGE_RESOLUTIONS_KEY) {
        setResolutions(loadArray<ItemResolutionRecord>(STORAGE_RESOLUTIONS_KEY));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Merge resolution flags onto both submitted reports and bundled demo items.
  const items = useMemo(() => {
    const resolutionMap = new Map<string, ItemResolutionRecord>();
    for (const record of resolutions) {
      resolutionMap.set(record.itemId, record);
    }
    return [...submittedReports, ...INITIAL_ITEMS].map((item) => {
      const record = resolutionMap.get(item.id);
      if (!record) return item;
      return {
        ...item,
        lifecycleStatus: 'returned' as const,
        resolved: true,
        resolvedAt: record.resolvedAt,
      };
    });
  }, [submittedReports, resolutions]);

  const userReports = useMemo(() => {
    if (!currentUser) return [];
    return items.filter((item) => item.userId === currentUser.id);
  }, [items, currentUser]);

  const userClaims = useMemo(() => {
    if (!currentUser) return [];
    return claims.filter((claim) => claim.userId === currentUser.id);
  }, [claims, currentUser]);

  const activityCount = userReports.length + userClaims.length;

  const selectedItem = useMemo(() => {
    if (!selectedItemId) return null;
    return items.find((item) => item.id === selectedItemId) ?? null;
  }, [items, selectedItemId]);

  const selectedItemClaims = useMemo(() => {
    if (!selectedItemId || !currentUser) return [];
    return claims.filter(
      (claim) =>
        claim.itemId === selectedItemId && claim.userId === currentUser.id
    );
  }, [claims, selectedItemId, currentUser]);

  const selectedItemResponses = useMemo(() => {
    if (!selectedItemId || !currentUser) return [];
    return foundResponses.filter(
      (resp) =>
        resp.itemId === selectedItemId && resp.userId === currentUser.id
    );
  }, [foundResponses, selectedItemId, currentUser]);

  const displayedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (browseFilter !== 'all' && item.status !== browseFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [items, browseFilter, searchQuery]);

  const clearAdminHashIfPresent = () => {
    if (isAdminHash()) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  };

  const scrollToBrowse = () => {
    window.requestAnimationFrame(() => {
      const target = document.getElementById('browse');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const redirectToLogin = (message: string, next: PendingAction = null) => {
    clearAdminHashIfPresent();
    setAuthNotice(message);
    setPendingAction(next);
    setActiveSection('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (section: ActiveSection) => {
    if (section === 'admin') {
      window.history.replaceState(null, '', '#admin');
      setActiveSection('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    clearAdminHashIfPresent();

    if (section === 'reports' && !currentUser) {
      redirectToLogin('Please sign in to view your reports and claims.', {
        type: 'reports',
      });
      return;
    }

    if (section === 'report' && !currentUser) {
      redirectToLogin('Please sign in to report an item.', {
        type: 'report',
        initialStatus: null,
      });
      return;
    }

    const wasOnStandalonePage =
      activeSection === 'report' ||
      activeSection === 'detail' ||
      activeSection === 'reports' ||
      activeSection === 'login' ||
      activeSection === 'signup' ||
      activeSection === 'admin';
    setActiveSection(section);

    if (
      section === 'home' ||
      section === 'report' ||
      section === 'detail' ||
      section === 'reports' ||
      section === 'login' ||
      section === 'signup'
    ) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (wasOnStandalonePage) {
      window.setTimeout(scrollToBrowse, 60);
    } else {
      scrollToBrowse();
    }
  };

  const handleOpenReportPage = (initialStatus: ItemStatus | null = null) => {
    clearAdminHashIfPresent();
    if (!currentUser) {
      redirectToLogin('Please sign in to report an item.', {
        type: 'report',
        initialStatus,
      });
      return;
    }
    setReportInitialStatus(initialStatus);
    setActiveSection('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectItem = (item: LostFoundItem) => {
    clearAdminHashIfPresent();
    setSelectedItemId(item.id);
    setActiveSection('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user: StudentUser) => {
    setCurrentUser(user);
    setAuthNotice(null);

    if (authService.isAdmin(user)) {
      window.history.replaceState(null, '', '#admin');
      setActiveSection('admin');
      setPendingAction(null);
      setToastMessage(`Signed in as admin (${user.fullName})`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setToastMessage(`Signed in as ${user.fullName}`);

    const action = pendingAction;
    setPendingAction(null);

    if (!action) {
      clearAdminHashIfPresent();
      setActiveSection('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action.type === 'report') {
      setReportInitialStatus(action.initialStatus);
      setActiveSection('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action.type === 'reports') {
      setActiveSection('reports');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action.type === 'detail') {
      setSelectedItemId(action.itemId);
      setActiveSection('detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    await authService.signOut();
    setCurrentUser(null);
    setPendingAction(null);
    setAuthNotice(null);
    clearAdminHashIfPresent();
    if (
      activeSection === 'reports' ||
      activeSection === 'report' ||
      activeSection === 'admin'
    ) {
      setActiveSection('home');
    }
    setToastMessage('Signed out');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddItem = (newItem: LostFoundItem) => {
    if (!currentUser) {
      redirectToLogin('Please sign in to report an item.', {
        type: 'report',
        initialStatus: newItem.status,
      });
      return;
    }
    setSubmittedReports((prev) => [
      { ...newItem, userId: currentUser.id },
      ...prev,
    ]);
    setToastMessage(`Saved “${newItem.name}”`);
  };

  const handleSubmitClaim = (newClaim: ItemClaim) => {
    if (!currentUser) {
      redirectToLogin('Please sign in to submit a claim.', {
        type: 'detail',
        itemId: newClaim.itemId,
      });
      return;
    }

    const targetItem = items.find((i) => i.id === newClaim.itemId);
    if (!targetItem) return;

    const currentStatus = getDisplayStatus(targetItem, claims);
    if (currentStatus === 'returned' || targetItem.resolved) {
      setToastMessage('This item has already been returned.');
      return;
    }

    const alreadyPending = claims.some(
      (claim) =>
        claim.itemId === newClaim.itemId &&
        claim.userId === currentUser.id &&
        claim.status === 'pending_verification'
    );
    if (alreadyPending) {
      setToastMessage('You already have a pending claim for this item.');
      return;
    }

    setClaims((prev) => [{ ...newClaim, userId: currentUser.id }, ...prev]);
    setToastMessage('Your claim has been submitted successfully.');
  };

  const handleSubmitFoundResponse = (newResponse: FoundResponse) => {
    if (!currentUser) {
      redirectToLogin('Please sign in to report a found item.', {
        type: 'detail',
        itemId: newResponse.itemId,
      });
      return;
    }
    setFoundResponses((prev) => [
      { ...newResponse, userId: currentUser.id },
      ...prev,
    ]);
    setToastMessage('Found item update saved');
  };

  const handleApproveClaim = (claimId: string) => {
    if (!authService.isAdmin(currentUser) || !currentUser) {
      setToastMessage('Administrator access required.');
      return;
    }

    const targetClaim = claims.find((c) => c.id === claimId);
    if (!targetClaim || targetClaim.status !== 'pending_verification') return;

    const targetItem = items.find((i) => i.id === targetClaim.itemId);
    if (targetItem?.resolved || resolutions.some((r) => r.itemId === targetClaim.itemId)) {
      setToastMessage('This item has already been resolved.');
      return;
    }

    const reviewedAt = formatToday();

    // Mark approved claim as Approved and close any other pending claims on the same resolved item.
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id === claimId) {
          return {
            ...claim,
            status: 'approved',
            reviewedAt,
            reviewedBy: currentUser.fullName,
          };
        }
        if (
          claim.itemId === targetClaim.itemId &&
          claim.status === 'pending_verification'
        ) {
          return {
            ...claim,
            status: 'rejected',
            reviewedAt,
            reviewedBy: currentUser.fullName,
          };
        }
        return claim;
      })
    );

    // Record item as Returned and resolved (persists for both user reports and demo items).
    setResolutions((prev) => [
      ...prev.filter((r) => r.itemId !== targetClaim.itemId),
      {
        itemId: targetClaim.itemId,
        resolvedAt: reviewedAt,
        approvedClaimId: claimId,
        resolvedBy: currentUser.fullName,
      },
    ]);

    setSubmittedReports((prev) =>
      prev.map((item) =>
        item.id === targetClaim.itemId
          ? {
              ...item,
              lifecycleStatus: 'returned',
              resolved: true,
              resolvedAt: reviewedAt,
            }
          : item
      )
    );

    setToastMessage('Claim approved — item marked Returned.');
  };

  const handleRejectClaim = (claimId: string) => {
    if (!authService.isAdmin(currentUser) || !currentUser) {
      setToastMessage('Administrator access required.');
      return;
    }

    const targetClaim = claims.find((c) => c.id === claimId);
    if (!targetClaim || targetClaim.status !== 'pending_verification') return;

    const reviewedAt = formatToday();

    setClaims((prev) =>
      prev.map((claim) =>
        claim.id === claimId
          ? {
              ...claim,
              status: 'rejected',
              reviewedAt,
              reviewedBy: currentUser.fullName,
            }
          : claim
      )
    );

    setToastMessage('Claim rejected — item remains available.');
  };

  const handleBackToBrowse = () => {
    clearAdminHashIfPresent();
    setActiveSection('browse');
    setBrowseFilter('all');
    setSearchQuery('');
    window.setTimeout(scrollToBrowse, 60);
  };

  const handleSearchSubmit = () => {
    clearAdminHashIfPresent();
    setActiveSection('browse');
    scrollToBrowse();
  };

  const handleClearFilters = () => {
    setBrowseFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EAE9DF] text-[#20231D]">
      <Navbar
        activeSection={activeSection}
        reportsCount={activityCount}
        currentUser={currentUser}
        onNavigate={handleNavigate}
        onOpenReport={() => handleOpenReportPage(null)}
        onOpenLogin={() => {
          clearAdminHashIfPresent();
          setAuthNotice(null);
          setPendingAction(null);
          setActiveSection('login');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeSection === 'admin' ? (
          <AdminPanel
            currentUser={currentUser}
            items={items}
            claims={claims}
            onAuthSuccess={handleAuthSuccess}
            onApproveClaim={handleApproveClaim}
            onRejectClaim={handleRejectClaim}
            onSelectItem={handleSelectItem}
            onBackToBrowse={handleBackToBrowse}
          />
        ) : activeSection === 'login' ? (
          <LoginPage
            notice={authNotice}
            onSuccess={handleAuthSuccess}
            onGoToSignup={() => {
              setActiveSection('signup');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackHome={() => {
              setAuthNotice(null);
              setPendingAction(null);
              handleNavigate('home');
            }}
          />
        ) : activeSection === 'signup' ? (
          <SignupPage
            onSuccess={handleAuthSuccess}
            onGoToLogin={() => {
              setActiveSection('login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackHome={() => {
              setAuthNotice(null);
              setPendingAction(null);
              handleNavigate('home');
            }}
          />
        ) : activeSection === 'report' && currentUser ? (
          <ReportPage
            currentUser={currentUser}
            initialStatus={reportInitialStatus}
            onBackToBrowse={handleBackToBrowse}
            onSubmitReport={handleAddItem}
          />
        ) : activeSection === 'detail' && selectedItem ? (
          <ItemDetailPage
            item={selectedItem}
            displayStatus={getDisplayStatus(selectedItem, claims)}
            claims={selectedItemClaims}
            responses={selectedItemResponses}
            currentUser={currentUser}
            onRequireAuth={(message) =>
              redirectToLogin(message, {
                type: 'detail',
                itemId: selectedItem.id,
              })
            }
            onBackToBrowse={handleBackToBrowse}
            onSubmitClaim={handleSubmitClaim}
            onSubmitFoundResponse={handleSubmitFoundResponse}
          />
        ) : activeSection === 'reports' && currentUser ? (
          <MyActivityPage
            reports={userReports}
            allItems={items}
            claims={userClaims}
            onSelectItem={handleSelectItem}
            onOpenReport={() => handleOpenReportPage(null)}
            onBrowseItems={handleBackToBrowse}
          />
        ) : (
          <>
            <Hero
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={handleSearchSubmit}
              onOpenReport={(status) => handleOpenReportPage(status)}
              items={items}
              onSelectItem={handleSelectItem}
            />

            <ItemsGrid
              items={displayedItems}
              claims={claims}
              heading="Browse Items"
              isReportsView={false}
              browseFilter={browseFilter}
              onSelectFilter={(filter) => {
                setActiveSection('browse');
                setBrowseFilter(filter);
              }}
              searchQuery={searchQuery}
              onClearFilters={handleClearFilters}
              onOpenReport={() => handleOpenReportPage(null)}
              onSelectItem={handleSelectItem}
            />

            <HowItWorks />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="drawer-enter fixed right-5 bottom-5 z-50 flex items-center gap-2 border border-[#20231D] bg-[#B8D957] px-4 py-3 text-sm font-semibold text-[#20231D]"
        >
          <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
