import {useEffect,useState,useRef} from 'react'
import {ShieldCheck,Mail,RefreshCw,FlaskConical} from 'lucide-react'
type Status={configured:Record<string,boolean>,accounts:Record<string,string>,model:string}
type Result={subject:string,sender:string,date:number|string,score:number|null,flags:string[],terms:string[],review:boolean,banking:boolean}
async function api(url:string,text?:string){
 const r=await fetch(url,{method:url==='/api/status'?'GET':'POST',headers:{'Content-Type':'application/json'},body:text?JSON.stringify({text}):undefined})
 const value=await r.json()
 if(!r.ok)throw Error(value.detail || 'Request failed')
 return value
}
function Finding({r}:{r:Result}){
 return <div className="mt-3 text-sm"><strong style={{color:r.review?'var(--amber)':'var(--blue)'}}>{r.review?'Review requested':r.score===null?'Unknown':'No strong signal'} · {r.score===null?'No matching vocabulary':r.score+'/100 model score'}</strong>
 {r.flags.map(f=><div key={f}>{f}</div>)}
 {!!r.terms.length&&<div>Words increasing the score · {r.terms.join(', ')}</div>}</div>
}
export default function Live(){
 const [s,status]=useState<Status>(),[items,set]=useState<Result[]>([]),[busy,wait]=useState(false),[auto,toggle]=useState(false),[filter,choose]=useState('All'),[last,time]=useState(''),[test,result]=useState<Result>(),[msg,error]=useState(location.search.includes('error=')?'Sign-in did not finish. Check consent, credentials and callback URL.':'')
 const lock=useRef(false)
 async function scan(state:Status){
 if(lock.current)return
 lock.current=true;wait(true);error('')
 try{
 const rows=await Promise.all(Object.keys(state.accounts).map(async p=>(await api('/api/scan/'+p)).map((r:Result)=>({...r,sender:r.sender+' → '+state.accounts[p]}))))
 set(rows.flat().sort((a,b)=>+new Date(b.date)- +new Date(a.date)));time(new Date().toLocaleTimeString())
 }catch(e){error(String(e));set([]);time('');toggle(false)}
 finally{lock.current=false;wait(false)}
 }
 useEffect(()=>{history.replaceState(null,'','/');api('/api/status').then((v:Status)=>{status(v);if(Object.keys(v.accounts).length)scan(v)}).catch(()=>error('Start the Python server and open http://localhost:8000.'))},[])
 useEffect(()=>{if(auto&&s){const id=setInterval(()=>scan(s),120000);return ()=>clearInterval(id)}},[auto,s])
 const connected=s&&Object.keys(s.accounts).length>0
 return <div className="app"><div className="qsLive">
 <div className="flex justify-between items-center gap-3 flex-wrap"><div className="flex items-center gap-2 text-xl font-bold"><img src="/logo.svg" width="29"/>QuantumShield</div><a href="/demo" className="btn"><FlaskConical size={16}/> Sample dashboard</a></div>
 <div className="mt-10 text-blue-300 flex items-center gap-2"><ShieldCheck size={18}/> Read-only access · Local session</div>
 <h1 className="mt-2">Mailbox security</h1>
 <p>Scan the latest 20 inbox messages per account. Sign in on your provider’s website. Only subjects and previews are scored.</p>
 {msg&&<div role="alert" className="my-4 text-amber-300">{msg}</div>}
 <div className="grid sm:grid-cols-2 gap-4 my-6">{['google','microsoft'].map((p,i)=>{
 const address=s?.accounts[p],ready=s?.configured[p]
 return <div className="box" key={p}><div className="flex items-center gap-3 font-semibold text-lg"><Mail color={i?'#62afff':'#ff9089'}/>{i?'Microsoft Outlook':'Google Gmail'}</div>
 <p className="my-3">{address|| (ready?'Ready to connect':'Set client ID and secret in .env')}</p>
 {address?<button disabled={busy} onClick={async()=>{try{await api('/disconnect/'+p);location.replace('/')}catch(e){error(String(e))}}}>Disconnect locally</button>:ready?<form action={'/connect/'+p} method="post"><button className="primary">Sign in with {i?'Microsoft':'Google'}</button></form>:<details><summary>Connection setup</summary><p>Create a Web application in {i?'Microsoft Entra (delegated User.Read and Mail.Read)':'Google Cloud (enable Gmail API and add your test user)'}. Register this redirect URI and restart the server after configuring .env.</p><code>{'http://localhost:8000/callback/'+p}</code></details>}</div>})}</div>
 <div className="box"><div className="flex flex-wrap gap-3 items-center justify-between"><h2>Inbox review {last&&'· '+last}</h2><div className="flex items-center flex-wrap gap-3"><label><input disabled={!connected} type="checkbox" checked={auto} onChange={e=>toggle(e.target.checked)}/> Every 2 min while open</label><button className="primary" disabled={!connected||busy} onClick={()=>s&&scan(s)}><RefreshCw size={15}/>{busy?'Scanning…':'Scan now'}</button></div></div>
 <div className="flex flex-wrap gap-2 my-4">{['All','Banking','Review'].map(f=><button key={f} className={filter===f?'primary':''} onClick={()=>choose(f)}>{f} · {items.filter(r=>f==='All'||(f==='Review'?r.review:r.banking)).length}</button>)}</div>
 {!items.length&&<p>{busy?'Retrieving inbox…':connected?last?'Inbox is empty.':'No scan results yet.':'Connect a mailbox to see your messages here.'}</p>}
 {items.filter(r=>filter==='All'||(filter==='Review'?r.review:r.banking)).map((r,i)=><div className="border-t border-slate-700 py-4" key={i}><p>{new Date(r.date).toLocaleString()} · {r.sender}</p><b>{r.subject}</b><Finding r={r}/></div>)}</div>
 <div className="box mt-5"><h2>Check a message locally</h2><p>Use a redacted subject or preview. Leave out passwords, codes and account numbers.</p>
 <form onSubmit={async e=>{e.preventDefault();const text=String(new FormData(e.currentTarget).get('text')).trim();if(text)try{result(await api('/api/check',text))}catch(e){error(String(e))}}}><textarea name="text" required maxLength={5000} onChange={()=>result(undefined)} placeholder="Paste a message here" className="w-full rounded-lg bg-slate-900 p-3 my-3"/><button>Analyze text</button></form>{test&&<Finding r={test}/>}</div>
 <p className="mt-5">{s?.model} · TF-IDF + logistic regression. Scores are uncalibrated. Review is triggered by a rule or a score of 55 or higher. Sender identity and transaction authenticity are unverified.</p>
 </div></div>
}
