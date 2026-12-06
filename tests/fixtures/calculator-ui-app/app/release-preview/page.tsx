import Link from 'next/link';
import { businessReleasePreviewCalculators } from '@/data/businessReleasePreview';
import styles from '../fixture.module.css';

const names:Record<string,string>={'platform-marketplace-fees':'Platform & Marketplace Fees','creator-economy':'Creator & Social Media Economy','ecommerce-saas':'E-Commerce & SaaS Metrics'};
export default function ReleasePreviewPage(){const groups=Object.entries(names).map(([id,name])=>({id,name,calculators:businessReleasePreviewCalculators.filter(item=>item.category===id)}));return <main className={styles.fixturePage}><section className={styles.fixturePanel}><p><strong>LOCAL RELEASE PREVIEW — NOINDEX</strong></p><h1>GyaanBucks business calculator release preview</h1><p>All links below are isolated fixture routes. They do not create production routes or change publication state.</p>{groups.map(group=><section key={group.id}><h2>{group.name} ({group.calculators.length})</h2><ul>{group.calculators.map(item=><li key={item.id}><Link href={item.previewRoute}>{item.title}</Link></li>)}</ul></section>)}</section></main>}
