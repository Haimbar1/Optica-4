import React, { useState } from 'react'; 
import { Eye, Phone, MapPin, Menu, X, Calendar, MessageCircle, Navigation, Glasses, Clock } from 'lucide-react';
import { BRANCHES_SUMMARY, MULTI_BRANCH, whatsappLink, displayPhone, branchWhatsapp } from '../data/branches';
import { useBranch, hoursInline } from '../branchContext';
import logoImg from '../assets/images/logo_optics.svg';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenBooking: () => void;
  onOpenCampaign?: () => void;
  onOpenTryOn?: () => void;
  onOpenHome?: () => void;
  /** Home page: scroll to the branches; a branch's page: back to the home page */
  onOpenBranches?: () => void;
  /** The section isn't on this page (e.g. /about): go to the home page and scroll to it */
  onGoSection?: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenBooking, onOpenCampaign, onOpenTryOn, onOpenHome, onOpenBranches, onGoSection }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const branch = useBranch();
  const hours = branch ? hoursInline(branch) : '';
  const waLink = whatsappLink(branch);
  const waPhone = displayPhone(branchWhatsapp(branch));

  const navItems = [
    { id: 'booking', label: 'תיאום תור' },
    { id: 'branches', label: branch ? 'כל הסניפים' : MULTI_BRANCH ? 'הסניפים שלנו' : 'איך מגיעים' },
    { id: 'social', label: 'אופטיקה חברתית' },
    { id: 'faq', label: 'שאלות ותשובות' },
    // a real page (static HTML), so people and crawlers find "צור קשר" in the main menu
    { id: 'contact-page', label: 'אודות וצור קשר' },
    // The address / arrival section is on a branch's page (the home page lists the branches instead)
    ...(branch ? [{ id: 'contact', label: 'הוראות הגעה' }] : []),
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    if (id === 'contact-page') {
      window.location.assign('/about');
      return;
    }
    setActiveTab(id);
    // "תיאום תור" goes to the page with the embedded calendar
    if (id === 'booking') {
      onOpenBooking();
      return;
    }
    if (id === 'branches' && onOpenBranches) {
      onOpenBranches();
      return;
    }

    const target = id === 'social' ? 'about' : id;
    const elem = document.getElementById(target);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    } else if (onGoSection) {
      onGoSection(target);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/98 backdrop-blur-md border-b border-gray-100 shadow-xs">
      {/* Top Banner Notice */}
      <div className="bg-[#0047AB] text-white py-2 px-4 text-xs sm:text-sm font-medium">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-[#E8F0FE] text-[#0047AB] text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
              {branch ? `סניף ${branch.name}` : 'מיזם אופטיקה חברתי'}
            </span>
            {(!branch || branch.address) && (
              <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-0.5 rounded-full font-bold text-amber-200 text-xs sm:text-sm">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                <span>{branch ? branch.address : BRANCHES_SUMMARY}</span>
              </span>
            )}
            {hours && (
              <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black text-xs sm:text-sm shadow-xs">
                <Clock className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span>שעות: {hours}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs">
            {branch?.wazeUrl ? (
              <a
                href={branch.wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-blue-100 transition-colors font-bold bg-white/10 px-2.5 py-0.5 rounded-lg"
              >
                <Navigation className="w-3.5 h-3.5 text-amber-300" />
                <span>ניווט ב-Waze</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('branches')}
                className="flex items-center gap-1 hover:text-blue-100 transition-colors font-bold bg-white/10 px-2.5 py-0.5 rounded-lg cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                <span>{branch ? 'כל הסניפים' : MULTI_BRANCH ? 'בחירת סניף' : 'איך מגיעים'}</span>
              </button>
            )}
            <span className="text-white/30">|</span>
            <button
              type="button"
              onClick={onOpenBooking}
              className="flex items-center gap-1 hover:text-blue-100 transition-colors font-bold cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-300" />
              <span>תיאום תור</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div
            onClick={() => (branch && onOpenHome ? onOpenHome() : handleNavClick('hero'))}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <img
              src={logoImg}
              alt="האופטיקה החברתית"
              className="w-16 h-16 shrink-0 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform border border-emerald-200"
            />
            <span className="self-center font-black text-xl lg:text-2xl leading-none tracking-tight text-[#0047AB] font-['Rubik'] whitespace-nowrap">
              האופטיקה החברתית
            </span>
          </div>

          {/* Navigation Links - Visible in Top Header */}
          <nav className="hidden xl:flex flex-1 items-center justify-center gap-1 2xl:gap-1.5 min-w-0 px-2">
            {navItems.map((item) => {
              const isBooking = item.id === 'booking';
              const isActive = activeTab === item.id;
              let btnStyle = '';

              if (isBooking) {
                btnStyle = isActive
                  ? 'bg-[#002D6B] text-white font-black shadow-md ring-2 ring-blue-300'
                  : 'bg-[#0047AB] text-white hover:bg-[#003580] font-extrabold shadow-xs';
              } else {
                btnStyle = isActive
                  ? 'bg-[#E8F0FE] text-[#0047AB]'
                  : 'text-gray-700 hover:text-[#0047AB] hover:bg-gray-50';
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-2 2xl:px-3.5 py-1.5 rounded-xl text-xs xl:text-[13px] 2xl:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${btnStyle}`}
                >
                  {item.label}
                </button>
              );
            })}

            {onOpenCampaign && (
              <button
                id="navbar-campaign-link-btn"
                onClick={onOpenCampaign}
                className="px-2 2xl:px-3.5 py-1.5 rounded-xl text-xs xl:text-[13px] 2xl:text-sm font-black bg-gradient-to-r from-[#62B83E] to-[#4C9C29] text-white hover:opacity-95 shadow-xs flex items-center gap-1.5 cursor-pointer animate-pulse whitespace-nowrap"
              >
                <span>🔥 מבצע 150 ₪</span>
              </button>
            )}

            {onOpenTryOn && (
              <button
                id="navbar-tryon-btn"
                onClick={onOpenTryOn}
                className="px-2 2xl:px-3.5 py-1.5 rounded-xl text-xs xl:text-[13px] 2xl:text-sm font-bold bg-[#E8F0FE] text-[#0047AB] hover:bg-blue-100 border border-blue-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Glasses className="w-4 h-4" />
                <span>מדידת משקפיים</span>
              </button>
            )}
          </nav>

          {/* CTA Action Buttons */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-[#25D366] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title="וואטסאפ החנות"
            >
              <MessageCircle className="w-4 h-4 fill-[#25D366] text-[#25D366]" />
              <span className="hidden 2xl:inline">וואטסאפ</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-gray-700 hover:bg-gray-100 focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Top Mobile Scrollable Menu Bar (Always visible at top on mobile) */}
      <div className="xl:hidden bg-slate-50 border-t border-b border-gray-200 px-3 py-2 overflow-x-auto no-scrollbar scroll-smooth">
        <div className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => {
            const isBooking = item.id === 'booking';
            const isActive = activeTab === item.id;
            let mobileBtnStyle = '';

            if (isBooking) {
              mobileBtnStyle = isActive
                ? 'bg-[#002D6B] text-white font-black ring-2 ring-blue-300'
                : 'bg-[#0047AB] text-white font-extrabold shadow-2xs';
            } else {
              mobileBtnStyle = isActive
                ? 'bg-[#E8F0FE] text-[#0047AB] border border-blue-200'
                : 'bg-white text-gray-800 border border-gray-200 hover:bg-blue-50 hover:text-[#0047AB]';
            }

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${mobileBtnStyle}`}
              >
                {item.label}
              </button>
            );
          })}
          {onOpenCampaign && (
            <button
              id="mobile-scroll-campaign-btn"
              onClick={onOpenCampaign}
              className="px-3 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-[#62B83E] to-[#4C9C29] text-white whitespace-nowrap cursor-pointer shadow-2xs"
            >
              🔥 מבצע 150 ₪ ומולטיפוקל
            </button>
          )}
          {onOpenTryOn && (
            <button
              id="mobile-scroll-tryon-btn"
              onClick={onOpenTryOn}
              className="px-3 py-1.5 rounded-xl text-xs font-black bg-[#E8F0FE] text-[#0047AB] border border-blue-200 whitespace-nowrap cursor-pointer"
            >
              📸 מדידת משקפיים
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-2">
          <div className="grid gap-1 py-2">
            {onOpenCampaign && (
              <button
                id="mobile-dropdown-campaign-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCampaign();
                }}
                className="w-full text-right px-4 py-3 rounded-xl text-base font-black bg-gradient-to-r from-[#EDF7E5] to-[#D8EECA] text-[#2C6A15] border border-[#B7E2A0] transition-colors cursor-pointer flex items-center justify-between"
              >
                <span>🔥 דף קמפיין: משקפיים ב-150 ₪ ועדשות מולטיפוקל: יפניות 800 ₪ / גרמניות 1,200 ₪</span>
                <span className="text-xs bg-[#4C9C29] text-white px-2 py-0.5 rounded-full font-bold">מעבר</span>
              </button>
            )}
            {onOpenTryOn && (
              <button
                id="mobile-dropdown-tryon-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTryOn();
                }}
                className="w-full text-right px-4 py-3 rounded-xl text-base font-black bg-[#E8F0FE] text-[#0047AB] border border-blue-200 cursor-pointer flex items-center justify-between"
              >
                <span>📸 מדידת משקפיים – צלמו סלפי ונסו מסגרות</span>
                <span className="text-xs bg-[#0047AB] text-white px-2 py-0.5 rounded-full font-bold">חדש</span>
              </button>
            )}
            {navItems.map((item) => {
              const isBooking = item.id === 'booking';
              const isActive = activeTab === item.id;
              let dropdownBtnStyle = '';

              if (isBooking) {
                dropdownBtnStyle = isActive
                  ? 'bg-[#002D6B] text-white font-black'
                  : 'bg-[#0047AB] text-white font-extrabold';
              } else {
                dropdownBtnStyle = isActive
                  ? 'bg-[#E8F0FE] text-[#0047AB] font-extrabold'
                  : 'text-slate-700 hover:bg-slate-50';
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-right px-4 py-3 rounded-xl text-base font-bold transition-colors cursor-pointer ${dropdownBtnStyle}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={whatsappLink(branch, `שלום, אשמח לקבל פרטים על האופטיקה החברתית${branch ? ` ${branch.inName}` : ''}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 rounded-xl font-bold text-center flex items-center justify-center gap-2 text-sm cursor-pointer shadow-xs"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>לחץ למעבר לוואטסאפ ({waPhone}) 📱</span>
            </a>
            {branch?.wazeUrl && (
              <a
                href={branch.wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-slate-100 text-slate-800 py-2.5 rounded-xl font-bold text-center flex items-center justify-center gap-2 border border-slate-200 text-sm cursor-pointer"
              >
                <Navigation className="w-4 h-4 text-[#0047AB]" />
                <span>ניווט ב-Waze לחנות ({branch.address})</span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
