import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { CategoryFilter } from './components/CategoryFilter';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ItemsGrid } from './components/ItemsGrid';
import { Navbar } from './components/Navbar';
import { ReportModal } from './components/ReportModal';
import { INITIAL_ITEMS } from './data/items';
import { ITEM_CATEGORIES } from './types';
import type {
  CategoryFilterValue,
  ItemStatus,
  LostFoundItem,
  NavFilter,
} from './types';

export default function App() {
  const [items, setItems] = useState<LostFoundItem[]>(INITIAL_ITEMS);
  const [inquiryIds, setInquiryIds] = useState<string[]>([]);
  const [activeNav, setActiveNav] = useState<NavFilter>('all');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterValue>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedItem, setSelectedItem] = useState<LostFoundItem | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportInitialStatus, setReportInitialStatus] =
    useState<ItemStatus>('lost');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activityItems = useMemo(() => {
    return items.filter(
      (item) => item.userSubmitted || inquiryIds.includes(item.id)
    );
  }, [items, inquiryIds]);

  const navAndSearchFiltered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeNav === 'lost' && item.status !== 'lost') return false;
      if (activeNav === 'found' && item.status !== 'found') return false;
      if (
        activeNav === 'activity' &&
        !item.userSubmitted &&
        !inquiryIds.includes(item.id)
      ) {
        return false;
      }
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.refCode.toLowerCase().includes(query)
      );
    });
  }, [items, activeNav, inquiryIds, searchQuery]);

  const categoryCounts = useMemo(() => {
    const map = { All: navAndSearchFiltered.length } as Record<
      CategoryFilterValue,
      number
    >;
    for (const cat of ITEM_CATEGORIES) {
      map[cat] = navAndSearchFiltered.filter(
        (item) => item.category === cat
      ).length;
    }
    return map;
  }, [navAndSearchFiltered]);

  const displayedItems = useMemo(() => {
    if (selectedCategory === 'All') return navAndSearchFiltered;
    return navAndSearchFiltered.filter(
      (item) => item.category === selectedCategory
    );
  }, [navAndSearchFiltered, selectedCategory]);

  const handleOpenReport = (initialStatus: ItemStatus = 'lost') => {
    setReportInitialStatus(initialStatus);
    setReportModalOpen(true);
  };

  const handleAddItem = (newItem: LostFoundItem) => {
    setItems((prev) => [newItem, ...prev]);
    setActiveNav('all');
    setSelectedCategory('All');
    setSearchQuery('');
    setToastMessage(`NO. ${newItem.refCode} ADDED TO CAMPUS INVENTORY.`);
    window.setTimeout(() => {
      const section = document.getElementById('listings');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleInquirySent = (itemId: string) => {
    setInquiryIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
    setToastMessage('NOTE LOGGED IN MY ACTIVITY.');
  };

  const handleSearchSubmit = () => {
    const section = document.getElementById('listings');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleClearFilters = () => {
    setActiveNav('all');
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EAECE6] text-[#171916]">
      <Navbar
        activeNav={activeNav}
        activityCount={activityItems.length}
        onSelectNav={setActiveNav}
        onOpenReport={() => handleOpenReport('lost')}
      />

      <main className="flex-1">
        <Hero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenReport={handleOpenReport}
          items={items}
          onSelectItem={setSelectedItem}
        />

        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          counts={categoryCounts}
        />

        <ItemsGrid
          items={displayedItems}
          activeNav={activeNav}
          searchQuery={searchQuery}
          inquiryIds={inquiryIds}
          onClearFilters={handleClearFilters}
          onOpenReport={() => handleOpenReport('lost')}
          onSelectItem={setSelectedItem}
        />
      </main>

      <Footer
        onSelectNav={setActiveNav}
        onOpenReport={() => handleOpenReport('lost')}
      />

      <ItemDetailModal
        item={selectedItem}
        hasInquiry={selectedItem ? inquiryIds.includes(selectedItem.id) : false}
        onClose={() => setSelectedItem(null)}
        onInquirySent={handleInquirySent}
      />

      <ReportModal
        isOpen={reportModalOpen}
        initialStatus={reportInitialStatus}
        nextRefNumber={items.length + 1}
        onClose={() => setReportModalOpen(false)}
        onSubmit={handleAddItem}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="drawer-enter fixed right-5 bottom-5 z-50 flex items-center gap-2.5 border border-[#171916] bg-[#C8F45A] px-4 py-3 font-mono text-[11px] font-semibold tracking-wider text-[#171916]"
        >
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
