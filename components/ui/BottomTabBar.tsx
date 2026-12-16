'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ClipboardList, Users, Menu } from 'lucide-react';
import { useI18n } from '@/components/i18n/LocaleProvider';

type Props = {
  onOpenMore: () => void;
};

export default function BottomTabBar({ onOpenMore }: Props) {
  const pathname = usePathname() ?? '';
  const { t } = useI18n();

  const tabs = [
    { href: '/dashboard', label: t.nav.dashboard, icon: Home, matcher: /^\/dashboard/ },
    { href: '/orders', label: t.nav.orders, icon: ClipboardList, matcher: /^\/orders/ },
    { href: '/clients', label: t.nav.clients, icon: Users, matcher: /^\/clients/ },
  ];

  const matchedTab = tabs.find((tab) => tab.matcher.test(pathname));
  const moreActive = !matchedTab;

  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 z-40"
      style={{ paddingBottom: 'var(--mobile-tab-bottom)' }}
    >
      <div className="flex items-stretch justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.matcher.test(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`min-h-[var(--mobile-tab-target)] min-w-0 flex-1 touch-manipulation flex flex-col items-center justify-center gap-1 py-2 transition-colors active:bg-neutral-100 dark:active:bg-neutral-800 ${
                active ? 'text-blue-600 dark:text-blue-400' : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <div className={`flex items-center justify-center rounded-xl px-5 py-1 transition-all duration-200 ${
                active ? 'bg-blue-50 dark:bg-blue-950/60' : ''
              }`}>
                <Icon size={24} strokeWidth={active ? 2.5 : 2} />
              </div>
              <span className="text-xs font-medium leading-none">{tab.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenMore}
          className={`min-h-[var(--mobile-tab-target)] min-w-0 flex-1 touch-manipulation flex flex-col items-center justify-center gap-1 py-2 transition-colors active:bg-neutral-100 dark:active:bg-neutral-800 ${
            moreActive ? 'text-blue-600 dark:text-blue-400' : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <div className={`flex items-center justify-center rounded-xl px-5 py-1 transition-all duration-200 ${
            moreActive ? 'bg-blue-50 dark:bg-blue-950/60' : ''
          }`}>
            <Menu size={24} strokeWidth={moreActive ? 2.5 : 2} />
          </div>
          <span className="text-xs font-medium leading-none">{t.nav.more}</span>
        </button>
      </div>
    </nav>
  );
}
