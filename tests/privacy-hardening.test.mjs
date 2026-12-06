import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('no unconditional tracking or advertising script in root layout',()=>{const s=read('src/app/layout.tsx');assert.doesNotMatch(s,/googletagmanager|pagead2|google-analytics-loader/);assert.match(s,/trackingEnabled=\{!businessUnpublishedPreviewEnabled\}/);});
test('analytics opt-in and advertising denial are explicit',()=>{const s=read('src/components/PrivacyControls/PrivacyControls.tsx');assert.match(s,/!trackingEnabled\|\|admin\|\|choice!=='accepted'/);assert.match(s,/analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'/);assert.match(s,/Reject optional analytics/);assert.match(s,/Privacy settings/);assert.match(s,/ga-disable-G-BK5J08XMEP/);assert.match(read('src/config/advertising.ts'),/enabled: false/);});
test('hero image declares dimensions and stable CSS ratio',()=>{assert.match(read('src/app/blog/[slug]/page.tsx'),/width=\{1200\} height=\{630\}/);assert.match(read('src/app/blog/blog.module.css'),/aspect-ratio:1200 \/ 630/);});
test('admin function search path change is limited to qualified existing function',()=>{assert.match(read('supabase/migrations/20261206130000_cms_admin_search_path.sql'),/ALTER FUNCTION public\.is_cms_admin\(\) SET search_path = ''/);});
