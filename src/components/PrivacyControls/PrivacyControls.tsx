'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from './PrivacyControls.module.css';

const KEY='gyaanbucks-analytics-consent-v1';
const EVENT='gyaanbucks-consent-change';
const ID='G-BK5J08XMEP';
type Choice='accepted'|'rejected'|'unset';
type AnalyticsWindow=Window & {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void; 'ga-disable-G-BK5J08XMEP'?:boolean};
let transient:Choice='unset';
function read():Choice {try {const value=localStorage.getItem(KEY);return value==='accepted'||value==='rejected'?value:transient;}catch{return transient;}}
function subscribe(cb:()=>void){window.addEventListener('storage',cb);window.addEventListener(EVENT,cb);return()=>{window.removeEventListener('storage',cb);window.removeEventListener(EVENT,cb);};}
function serverChoice():Choice{return 'unset';}
function save(choice:Choice){transient=choice;try{localStorage.setItem(KEY,choice);}catch{/* session only */}window.dispatchEvent(new Event(EVENT));}
function disableAnalytics(){const w=window as AnalyticsWindow;w['ga-disable-G-BK5J08XMEP']=true;}
function clearAnalyticsCookies(){for(const entry of document.cookie.split(';')){const name=entry.trim().split('=')[0];if(name==='_ga'||name.startsWith('_ga_')){for(const domain of ['',location.hostname,'.'+location.hostname,'.gyaanbucks.com']){document.cookie=`${name}=; Max-Age=0; Path=/${domain?'; Domain='+domain:''}`;}}}}
export default function PrivacyControls({trackingEnabled}:{trackingEnabled:boolean}){
 const pathname=usePathname();const admin=pathname==='/admin'||pathname.startsWith('/admin/');
 const choice=useSyncExternalStore(subscribe,read,serverChoice);const [open,setOpen]=useState(false);
 useEffect(()=>{const w=window as AnalyticsWindow;if(!trackingEnabled||admin||choice!=='accepted'){disableAnalytics();return;}w['ga-disable-G-BK5J08XMEP']=false;
 if(document.getElementById('gb-ga4'))return;
 w.dataLayer=w.dataLayer||[];
 w.gtag=function(){w.dataLayer?.push(arguments);};
 w.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 w.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 w.gtag('js',new Date());w.gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
 const tag=document.createElement('script');tag.id='gb-ga4';tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(tag);
 },[choice,trackingEnabled,admin]);
 useEffect(()=>{if(read()!=='accepted'){disableAnalytics();clearAnalyticsCookies();}},[choice]);
 if(admin)return null;
 function choose(value:Choice){if(value==='rejected'){disableAnalytics();clearAnalyticsCookies();}save(value);setOpen(false);if(value==='rejected'&&document.getElementById('gb-ga4'))location.reload();}
 return <section className={trackingEnabled?styles.root:styles.preview} aria-label="Privacy preferences">
 {(choice==='unset'||open)?<div className={styles.panel}><h2>Privacy choices</h2><p>Calculators work without analytics. With your permission, Google Analytics helps us understand how the website is used. Advertising is currently disabled.</p><p><Link href="/cookie-policy">Cookie Policy</Link> · <Link href="/privacy">Privacy Policy</Link></p><div className={styles.actions}><button type="button" onClick={()=>choose('rejected')}>Reject optional analytics</button><button type="button" onClick={()=>choose('accepted')}>Allow analytics</button>{choice!=='unset'&&<button type="button" onClick={()=>setOpen(false)}>Cancel</button>}</div></div>:<button type="button" className={styles.settings} onClick={()=>setOpen(true)}>Privacy settings</button>}
 </section>;
}
