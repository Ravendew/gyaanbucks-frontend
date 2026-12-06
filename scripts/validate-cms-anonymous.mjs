// Read-only live API checks. Use: node --env-file=.env.local scripts/validate-cms-anonymous.mjs
// No credential values or private rows are printed or persisted.
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if(!url||!key)throw new Error('Missing public Supabase configuration');
const endpoint=new URL(url);if(endpoint.protocol!=='https:'||!endpoint.hostname.endsWith('.supabase.co'))throw new Error('Expected HTTPS Supabase project URL');
if(key.startsWith('sb_secret_'))throw new Error('Do not use a secret key');
if(!key.startsWith('sb_publishable_')){let role;try{role=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role;}catch{}if(role!=='anon')throw new Error('Use only the publishable or legacy anon key');}
const headers={apikey:key,...(key.startsWith('sb_publishable_')?{}:{Authorization:`Bearer ${key}`})};
const results=[];let failures=0;
function record(name,pass,status){results.push({name,pass,status});if(!pass)failures++;}
for(const table of ['admin_profiles','blog_posts','blog_post_tags','blog_calculator_links','blog_related_posts','blog_revisions','blog_redirects','media_assets','admin_audit_logs']){
 const r=await fetch(`${endpoint.origin}/rest/v1/${table}?select=*&limit=1`,{headers,signal:AbortSignal.timeout(15000)});const body=await r.json().catch(()=>null);record(`Anonymous direct read: ${table}`,[401,403].includes(r.status)||(r.ok&&Array.isArray(body)&&body.length===0),r.status);
}
const list=await fetch(`${endpoint.origin}/rest/v1/rpc/cms_public_list`,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({p_limit:10}),signal:AbortSignal.timeout(15000)});const body=await list.json().catch(()=>null);record('Public published snapshot listing',list.ok&&Array.isArray(body)&&body.every(p=>!('content_json' in p)&&!('status' in p)&&!('primary_keyword' in p)&&Date.parse(p.published_at)<=Date.now()),list.status);
const missing=await fetch(`${endpoint.origin}/rest/v1/rpc/cms_public_article`,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({p_slug:`missing-release-check-${crypto.randomUUID()}`}),signal:AbortSignal.timeout(15000)});const empty=await missing.json().catch(()=>null);record('Unknown slug returns no article',missing.ok&&Array.isArray(empty)&&empty.length===0,missing.status);
console.log(JSON.stringify({results,failures,limitations:'Read-only anonymous checks; no authenticated non-admin, write, draft fixture or storage tests performed.'},null,2));if(failures)process.exitCode=1;
