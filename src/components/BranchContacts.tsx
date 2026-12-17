import React from 'react';
import { Phone, Bot, MessageCircle, Store } from 'lucide-react';
import { Branch, displayPhone, telHref, whatsappLink } from '../data/branches';

interface ContactItem {
  key: string;
  label: string;
  number: string;
  href: string;
  external?: boolean;
  icon: React.ElementType;
  whatsapp?: boolean;
}

/** The tile's icon by the title typed in the portal: the shop, the booking bot, else a phone. */
const iconFor = (label: string): React.ElementType =>
  label.startsWith('חנות') ? Store : /נועה|דיגיטלי|בוט/.test(label) ? Bot : Phone;

/** The branch's own ways to reach it — only those it has (a branch without any gets an empty list). */
export function branchContactItems(b: Branch): ContactItem[] {
  const items: ContactItem[] = [];
  // the portal's phones, in its order, each with the title typed there
  b.phones.forEach((p, i) =>
    items.push({ key: `phone${i}`, label: p.label || 'טלפון', number: p.number, href: telHref(p.number), icon: iconFor(p.label) }),
  );
  if (b.whatsapp)
    items.push({ key: 'wa', label: 'וואטסאפ', number: displayPhone(b.whatsapp), href: whatsappLink(b), external: true, icon: MessageCircle, whatsapp: true });
  return items;
}

interface BranchContactsProps {
  branch: Branch;
  /** "light" on white cards, "dark" on the blue/dark headers */
  tone?: 'light' | 'dark';
  /** Grid columns from sm up (1 = a list) */
  columns?: 1 | 2 | 4;
  className?: string;
  /** WhatsApp as its own full-width tile pushed to the bottom (mt-auto) — in a flex column, so it
   *  sits at the same height in cards that have a different number of phones */
  whatsappLast?: boolean;
}

// The phones / WhatsApp of a branch as tappable tiles: label on top, number below.
export const BranchContacts: React.FC<BranchContactsProps> = ({ branch, tone = 'light', columns = 2, className = '', whatsappLast = false }) => {
  const all = branchContactItems(branch);
  if (!all.length) return null;
  const cols = columns === 4 ? 'grid-cols-2 lg:grid-cols-4' : columns === 2 ? 'grid-cols-2' : 'grid-cols-1';
  const items = whatsappLast ? all.filter((it) => !it.whatsapp) : all;
  const wa = whatsappLast ? all.find((it) => it.whatsapp) : undefined;
  const tile = (it: ContactItem, extra = '') => {
    const Icon = it.icon;
    const look = it.whatsapp
      ? 'bg-[#25D366] hover:bg-[#1DA851] text-white border-transparent'
      : tone === 'dark'
        ? 'bg-white/10 hover:bg-white/20 text-white border-white/25'
        : 'bg-white hover:bg-gray-50 text-gray-900 border-gray-200';
    const sub = it.whatsapp ? 'text-white/85' : tone === 'dark' ? 'text-blue-100' : 'text-gray-500';
    const iconColor = it.whatsapp ? 'text-white' : tone === 'dark' ? 'text-amber-300' : 'text-[#0047AB]';
    return (
      <a
        key={it.key}
        data-contact={it.key}
        href={it.href}
        target={it.external ? '_blank' : undefined}
        rel={it.external ? 'noopener noreferrer' : undefined}
        className={`flex items-center gap-2 border rounded-xl px-2.5 py-1.5 transition-colors ${look} ${extra}`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
        <span className="min-w-0 leading-tight">
          <span className={`block text-[10.5px] font-bold truncate ${sub}`}>{it.label}</span>
          <span className="block text-xs font-black" dir="ltr" style={{ textAlign: 'right' }}>{it.number}</span>
        </span>
      </a>
    );
  };
  const grid = items.length ? <div className={`grid ${cols} gap-1.5 ${className}`}>{items.map((it) => tile(it))}</div> : null;
  if (!wa) return grid;
  return (
    <>
      {grid}
      <div className="mt-auto pt-1">{tile(wa, 'w-full')}</div>
    </>
  );
};
