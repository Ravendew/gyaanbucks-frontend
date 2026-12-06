'use client';

import { useEffect } from 'react';
import { getEnabledAdSlot, type AdPlacement } from '@/config/advertising';
import styles from './AdSlot.module.css';

type AdSlotProps = { placement: AdPlacement; className?: string };

export default function AdSlot({ placement, className }: AdSlotProps) {
  const slotId = getEnabledAdSlot(placement);

  useEffect(() => {
    if (!slotId) return;
    const adsWindow = window as Window & { adsbygoogle?: unknown[] };
    (adsWindow.adsbygoogle ||= []).push({});
  }, [slotId]);

  if (!slotId) return null;

  return (
    <aside className={`${styles.slot} ${className ?? ''}`} aria-label="Advertisement">
      <ins className="adsbygoogle" data-ad-format="auto" data-full-width-responsive="true" data-ad-slot={slotId} />
    </aside>
  );
}
