/** Stable, font-independent decorative icons. No emoji or external icon dependency. */
export default function CategoryIcon({ id }: { id?: string }) {
  const paths: Record<string, string> = {
    'platform-marketplace-fees': 'M3 9l2-5h14l2 5M3 9v2a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0V9M5 14v6h14v-6M10 20v-5h4v5',
    'creator-economy': 'M3 5h18v14H3zM10 9l5 3-5 3z',
    'ecommerce-saas': 'M4 4v16h16M8 16v-4M13 16V8M18 16V5',
    'loan-mortgage': 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
    'age-date-time': 'M4 6h16v15H4zM8 3v6M16 3v6M4 11h16M8 15h2M14 15h2',
    education: 'M2 9l10-5 10 5-10 5zM6 11v6l6 3 6-3v-6M22 9v7',
    'everyday-utility': 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    financial: 'M4 6h16v12H4zM8 10h8M8 14h4',
    'investment-retirement': 'M3 19h18M4 15l6-6 4 4 6-8M15 5h5v5',
    'tax-salary': 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
    'business': 'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
    'real-estate-construction': 'M3 21h18M6 21V3h8v18M14 10h5v11M9 7h2M9 11h2M9 15h2',
    'health-fitness': 'M3 12h5l3-7 3 14 3-7h4',
    'unit-converters': 'M3 8h18M17 4l4 4-4 4M21 16H3M7 12l-4 4 4 4',
  };
  const fallback = 'M5 3h14v18H5zM8 6h8v3H8zM8 13h1M12 13h1M16 13h1M8 17h1M12 17h1M16 17h1';
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{flexShrink:0,verticalAlign:'middle'}}><path d={paths[id ?? ''] ?? fallback}/></svg>;
}
