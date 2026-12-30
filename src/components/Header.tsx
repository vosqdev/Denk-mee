import { useState } from 'react';
import { Menu, MessageSquare, UserCog, X } from 'lucide-react';

interface HeaderProps {
  onJumpToContact: () => void;
  onJumpToAdmin: () => void;
  isAdmin?: boolean;
}

const NAV_ITEMS = [
  { href: '#projecten', label: 'Projecten' },
  { href: '#participatie', label: 'Participatie' },
  { href: '#hoe-werkt-het', label: 'Hoe werkt het' },
];

export function Header({
  onJumpToContact,
  onJumpToAdmin,
  isAdmin = false,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E8EFEF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A6E]"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#007A6E] text-white shadow-xs"
          >
            <MessageSquare className="w-4 h-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#0B1324]">
            DenkMee.com
          </span>
        </a>

        <nav
          aria-label="Hoofdnavigatie"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#475569]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 whitespace-nowrap shrink-0 hover:text-[#0B1324] hover:underline underline-offset-4 decoration-[#007A6E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A6E]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onJumpToContact}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#007A6E] hover:bg-[#006359] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
          >
            Contact
          </button>

          <button
            type="button"
            onClick={onJumpToAdmin}
            aria-label="Beheerder"
            title={isAdmin ? 'Beheeromgeving (ingelogd)' : 'Beheerder'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E] ${
              isAdmin
                ? 'border-[#007A6E] bg-[#E6F4F1] text-[#007A6E] hover:bg-[#D5ECE7]'
                : 'border-[#DCE5E4] bg-white text-[#475569] hover:text-[#0B1324] hover:border-[#007A6E] hover:bg-[#F7FAFA]'
            }`}
          >
            <UserCog className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Menu sluiten' : 'Menu openen'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-[#0B1324] hover:bg-[#F2F7F6] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A6E]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E8EFEF] bg-white px-4 py-4">
          <nav aria-label="Mobiele navigatie" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F2F7F6] rounded-xl transition-colors"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onJumpToContact();
              }}
              className="mt-2 w-full px-4 py-2.5 text-sm font-medium text-white bg-[#007A6E] hover:bg-[#006359] rounded-full transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
