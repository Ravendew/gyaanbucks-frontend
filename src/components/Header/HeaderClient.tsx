'use client';

import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import CalculatorSearch from '@/components/CalculatorSearch/CalculatorSearch';
import styles from './Header.module.css';

export type HeaderNavigationGroup = {
  id: string;
  name: string;
  route: string;
  icon: string;
  calculatorCount: number;
  calculators: readonly {
    id: string;
    title: string;
    route: string;
    icon?: string;
  }[];
};

type Props = {
  businessMode: boolean;
  businessGroups: readonly HeaderNavigationGroup[];
  generalGroups: readonly HeaderNavigationGroup[];
};

export default function HeaderClient({
  businessMode,
  businessGroups,
  generalGroups,
}: Props) {
  const pathname = usePathname();
  const [calculatorMenuOpen, setCalculatorMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const calculatorMenuRef = useRef<HTMLDivElement>(null);
  const calculatorButtonRef = useRef<HTMLButtonElement>(null);
  const businessButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [menuKind,setMenuKind]=useState<'general'|'business'>('general');
  const visibleMenuGroups = menuKind==='business'&&businessMode ? businessGroups : generalGroups;
  const mobileGroups = businessMode ? [...businessGroups,...generalGroups] : generalGroups;

  const closeAllPanels = () => {
    setCalculatorMenuOpen(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      if (searchOpen) {
        setSearchOpen(false);
        window.requestAnimationFrame(() => searchButtonRef.current?.focus());
      } else if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        window.requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
      } else if (calculatorMenuOpen) {
        setCalculatorMenuOpen(false);
        window.requestAnimationFrame(() => (menuKind==='business'?businessButtonRef.current:calculatorButtonRef.current)?.focus());
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        closeAllPanels();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [calculatorMenuOpen, mobileMenuOpen, searchOpen, menuKind]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => mobileMenuRef.current?.querySelector<HTMLElement>('a,button')?.focus());
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileMenuOpen]);

  const isActive = (section: 'home' | 'calculators' | 'categories' | 'blog' | 'about' | 'contact') => {
    if (section === 'home') return pathname === '/';
    if (section === 'calculators') return pathname.startsWith('/tools') && !pathname.startsWith('/tools/business/');
    if (section === 'categories') return pathname.startsWith('/categories');
    if (section === 'blog') return pathname.startsWith('/blog');
    if (section === 'contact') return pathname === '/contact';
    return pathname === '/about';
  };

  const focusFirstCalculatorLink = () => {
    window.requestAnimationFrame(() => {
      calculatorMenuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    });
  };

  const handleMenuKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const links = Array.from(
      calculatorMenuRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [],
    );
    if (links.length === 0) return;
    event.preventDefault();
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    let next = current;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = links.length - 1;
    if (event.key === 'ArrowDown') next = current < links.length - 1 ? current + 1 : 0;
    if (event.key === 'ArrowUp') next = current > 0 ? current - 1 : links.length - 1;
    links[next]?.focus();
  };

  const openCalculatorMenu = (kind:'general'|'business'='general') => {
    setCalculatorMenuOpen(current=>menuKind===kind?!current:true);
    setMenuKind(kind);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const openSearch = () => {
    setSearchOpen((current) => !current);
    setCalculatorMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const openMobileMenu = () => {
    setMobileMenuOpen((current) => !current);
    setCalculatorMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <header ref={headerRef} className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo} onClick={closeAllPanels}>
          Gyaan<span>Bucks</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          <Link href="/" className={isActive('home') ? styles.activeNavItem : undefined} aria-current={isActive('home') ? 'page' : undefined}>
            Home
          </Link>
          <button
            ref={calculatorButtonRef}
            type="button"
            className={isActive('calculators') ? styles.activeNavItem : undefined}
            aria-expanded={calculatorMenuOpen&&menuKind==='general'}
            aria-controls={calculatorMenuOpen ? "calculator-navigation" : undefined}
            onClick={()=>openCalculatorMenu('general')}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowDown') return;
              event.preventDefault();
              setMenuKind('general');
              setCalculatorMenuOpen(true);
              setSearchOpen(false);
              focusFirstCalculatorLink();
            }}
          >
            Calculators
            <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
          </button>
          <Link href="/categories" className={isActive('categories') ? styles.activeNavItem : undefined} aria-current={isActive('categories') ? 'page' : undefined} onClick={closeAllPanels}>
            Categories
          </Link>
          {businessMode && <button ref={businessButtonRef} type="button" className={pathname.startsWith('/tools/business/')?styles.activeNavItem:undefined} aria-expanded={calculatorMenuOpen&&menuKind==='business'} aria-controls={calculatorMenuOpen ? "calculator-navigation" : undefined} onClick={()=>openCalculatorMenu('business')} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setMenuKind('business');setCalculatorMenuOpen(true);setSearchOpen(false);focusFirstCalculatorLink();}}}>Business Tools <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>}
          <Link href="/blog" className={isActive('blog') ? styles.activeNavItem : undefined} aria-current={isActive('blog') ? 'page' : undefined} onClick={closeAllPanels}>Blog</Link>
          <Link href="/about" className={isActive('about') ? styles.activeNavItem : undefined} aria-current={isActive('about') ? 'page' : undefined} onClick={closeAllPanels}>
            About
          </Link>
          <Link href="/contact" className={isActive('contact') ? styles.activeNavItem : undefined} aria-current={isActive('contact') ? 'page' : undefined} onClick={closeAllPanels}>Contact</Link>
        </nav>

        <div className={styles.actions}>
          <button
            ref={searchButtonRef}
            type="button"
            className={styles.iconButton}
            aria-label={searchOpen ? 'Close calculator search' : 'Open calculator search'}
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "header-calculator-search" : undefined}
            onClick={openSearch}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
          </button>
          <button
            ref={mobileMenuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? "mobile-navigation" : undefined}
            onClick={openMobileMenu}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">{mobileMenuOpen ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}</svg>
          </button>
        </div>
      </div>

      {calculatorMenuOpen && (
        <div ref={calculatorMenuRef} id="calculator-navigation" className={styles.calculatorMenu} onKeyDown={handleMenuKeyboard} data-navigation-mode={menuKind}>
          <div className={`container ${styles.calculatorMenuInner}`}>
            <div className={styles.menuIntro}>
              <div>
                <strong>Published calculators</strong>
                <span>Choose a category or open a calculator directly.</span>
              </div>
              <Link href="/tools" className={styles.allCalculatorsLink} onClick={closeAllPanels}>All Calculators →</Link>
            </div>
            <div className={styles.menuGroups}>
              {visibleMenuGroups.map((group) => (
                <section key={group.id} className={styles.menuGroup} data-navigation-group={group.id}>
                  <Link href={group.route} className={styles.menuGroupTitle} onClick={closeAllPanels}>
                    <span aria-hidden="true"><CategoryIcon id={group.id}/></span>
                    <span><strong>{group.name}</strong><small>{group.calculatorCount} published</small></span>
                  </Link>
                  <div className={styles.menuCalculatorLinks}>
                    {group.calculators.map((calculator) => (
                      <Link key={calculator.id} href={calculator.route} onClick={closeAllPanels}>{calculator.title}</Link>
                    ))}
                  </div>
                  <Link href={group.route} className={styles.viewCategoryLink} onClick={closeAllPanels}>View category</Link>
                </section>
              ))}
            </div>
            {businessMode && (
              <Link href="/categories#other-free-calculators" className={styles.otherToolsLink} onClick={closeAllPanels}>Other Free Calculators →</Link>
            )}
          </div>
        </div>
      )}

      {searchOpen && (
        <div id="header-calculator-search" className={styles.searchPanel}>
          <div className={`container ${styles.searchPanelInner}`}>
            <div className={styles.searchPanelHeader}>
              <div><strong>Find a calculator</strong><span>Search published calculators and active categories.</span></div>
              <button type="button" className={styles.closePanelButton} aria-label="Close calculator search" onClick={() => { setSearchOpen(false); searchButtonRef.current?.focus(); }}>×</button>
            </div>
            <CalculatorSearch compact autoFocus inputId="header-search-input" onNavigate={closeAllPanels} />
          </div>
        </div>
      )}

      {mobileMenuOpen && (
        <div ref={mobileMenuRef} id="mobile-navigation" className={styles.mobileMenu}>
          <nav className="container" aria-label="Mobile navigation">
            <Link href="/" aria-current={isActive('home') ? 'page' : undefined} onClick={closeAllPanels}>Home</Link>
            <Link href="/tools" aria-current={isActive('calculators') ? 'page' : undefined} onClick={closeAllPanels}>All Calculators</Link>
            <Link href="/categories" aria-current={isActive('categories') ? 'page' : undefined} onClick={closeAllPanels}>Categories</Link>
            <Link href="/blog" aria-current={isActive('blog') ? 'page' : undefined} onClick={closeAllPanels}>Blog</Link>
            <p className={styles.mobileMenuLabel}>Published categories</p>
            <div className={styles.mobileCategoryLinks}>
              {mobileGroups.map(group=><details key={group.id} className={styles.mobileAccordion}><summary><span aria-hidden="true"><CategoryIcon id={group.id}/></span><span>{group.name}</span><small>{group.calculatorCount}</small></summary><Link href={group.route} onClick={closeAllPanels}>View category</Link>{group.calculators.map(calculator=><Link key={calculator.id} href={calculator.route} aria-current={pathname===calculator.route?'page':undefined} onClick={closeAllPanels}>{calculator.title}</Link>)}</details>)}
            </div>
            {businessMode && <Link href="/categories#other-free-calculators" onClick={closeAllPanels}>Other Free Calculators</Link>}
            <div className={styles.mobileMenuDivider} />
            <Link href="/about" onClick={closeAllPanels}>About</Link>
            <Link href="/contact" aria-current={isActive('contact') ? 'page' : undefined} onClick={closeAllPanels}>Contact</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
