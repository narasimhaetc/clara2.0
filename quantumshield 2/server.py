import asyncio, base64, hashlib, os, secrets, time
from urllib.parse import urlencode
from pathlib import Path
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import RedirectResponse, FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, Field
from detector import analyze, source

root = Path(__file__).parent
load_dotenv(root/'.env')
origin = 'http://localhost:8000'
ms = 'https://login.microsoftonline.com/common/oauth2/v2.0/'
gmail = 'https://gmail.googleapis.com/gmail/v1/users/me'
graph = 'https://graph.microsoft.com/v1.0/me'
providers = {
 'google': ('https://accounts.google.com/o/oauth2/v2/auth','https://oauth2.googleapis.com/token','https://www.googleapis.com/auth/gmail.readonly'),
 'microsoft': (ms+'authorize',ms+'token','https://graph.microsoft.com/User.Read https://graph.microsoft.com/Mail.Read offline_access')
}
app = FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
app.add_middleware(TrustedHostMiddleware,allowed_hosts=['localhost','testserver'])
sessions = {}
def creds(p):
    return {k:os.getenv(p.upper()+'_'+k.upper()) for k in ('client_id','client_secret')}
def callback(p):
    return origin+'/callback/'+p

@app.middleware('http')
async def guard(req: Request, call_next):
    if req.method=='POST' and req.headers.get('origin')!=origin:
        return JSONResponse({},403)
    for key,s in list(sessions.items()):
        if s['until'] < time.time(): sessions.pop(key,None)
    res = await call_next(req)
    res.headers.update({'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
        'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'"})
    return res

def session(req):
    return sessions.get(req.cookies.get('qs'),{})
def rotate(req,s,url):
    sessions.pop(req.cookies.get('qs'),None)
    key=secrets.token_urlsafe(32)
    sessions[key]=s
    res=RedirectResponse(url,303)
    res.set_cookie('qs',key,httponly=True,samesite='lax',max_age=28800)
    return res

@app.get('/api/status')
def status(req: Request):
    return dict(configured={p:all(creds(p).values()) for p in providers},
                accounts={p:a['email'] for p,a in session(req).get('accounts',{}).items()},model=source)

@app.post('/connect/{p}')
async def connect(p:str,req:Request):
    if p not in providers or not all(creds(p).values()): raise HTTPException(400,'Configure provider first')
    state,verifier=secrets.token_urlsafe(32),secrets.token_urlsafe(48)
    challenge=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')
    params=dict(client_id=creds(p)['client_id'],redirect_uri=callback(p),scope=providers[p][2],
                response_type='code',state=state,code_challenge=challenge,code_challenge_method='S256',prompt='select_account')
    if p=='google': params.update(access_type='offline',prompt='consent select_account')
    s=session(req) or dict(until=time.time()+28800,accounts={})
    s['pending']=(p,state,verifier,time.time()+600)
    return rotate(req,s,providers[p][0]+'?'+urlencode(params))

async def token(c,p,**data):
    r=await c.post(providers[p][1],data={**creds(p),**data})
    r.raise_for_status()
    d=r.json()
    return dict(access=d['access_token'],refresh=d.get('refresh_token',data.get('refresh_token')),
                expires=time.time()+int(d.get('expires_in',3600))-90)

async def get(c,a,url,params=None):
    r=await c.get(url,params=params,headers={'Authorization':'Bearer '+a['access']})
    r.raise_for_status()
    return r.json()

@app.get('/callback/{p}')
async def finish(p:str,req:Request,state:str='',code:str=''):
    s=session(req)
    pending=s.get('pending')
    if not pending or pending[0]!=p or pending[1]!=state or pending[3]<time.time():
        return RedirectResponse('/?error=state',303)
    s.pop('pending')
    if not code: return RedirectResponse('/?error=cancel',303)
    try:
        async with httpx.AsyncClient(timeout=15) as c:
            a=await token(c,p,code=code,grant_type='authorization_code',redirect_uri=callback(p),code_verifier=pending[2])
            if p=='google':
                email=(await get(c,a,gmail+'/profile'))['emailAddress']
            else:
                profile=await get(c,a,graph,{'$select':'mail,userPrincipalName'})
                email=profile.get('mail') or profile['userPrincipalName']
            a.update(email=email,lock=asyncio.Lock())
            s['accounts'][p]=a
    except (httpx.HTTPError,KeyError,ValueError):
        return RedirectResponse('/?error=provider',303)
    return rotate(req,s,'/')

@app.post('/disconnect/{p}')
async def disconnect(req:Request,p:str):
    s=session(req)
    s.get('accounts',{}).pop(p,None)
    s.pop('pending',None)
    if not s.get('accounts'): sessions.pop(req.cookies.get('qs'),None)
    return {'ok':True}

def report(subject,sender,preview,date):
    return dict(subject=subject or '(No subject)',sender=sender or 'Unknown',date=date,
                **analyze((subject or '')+' '+(preview or '')))

async def inbox(c,p,a):
    if p=='microsoft':
        d=await get(c,a,graph+'/mailFolders/inbox/messages',{'$top':20,'$orderby':'receivedDateTime desc','$select':'subject,from,bodyPreview,receivedDateTime'})
        return [report(m.get('subject'),((m.get('from') or {}).get('emailAddress') or {}).get('address'),m.get('bodyPreview'),m['receivedDateTime']) for m in d['value']]
    ids=await get(c,a,gmail+'/messages',{'labelIds':'INBOX','maxResults':20})
    limit=asyncio.Semaphore(4)
    async def one(m):
        async with limit:
            d=await get(c,a,gmail+'/messages/'+m['id'],{'format':'full','fields':'snippet,internalDate,payload/headers'})
            h={v['name'].lower():v['value'] for v in d['payload']['headers']}
            return report(h.get('subject'),h.get('from'),d.get('snippet'),int(d['internalDate']))
    return await asyncio.gather(*(one(m) for m in ids.get('messages',[])))

@app.post('/api/scan/{p}')
async def scan(req:Request,p:str):
    a=session(req).get('accounts',{}).get(p)
    if not a: raise HTTPException(401,'Please reconnect your mailbox.')
    async with a['lock'],httpx.AsyncClient(timeout=20) as c:
        try:
            if a['expires']<=time.time():
                if not a['refresh']: raise HTTPException(401,'Session expired. Reconnect.')
                a.update(await token(c,p,grant_type='refresh_token',refresh_token=a['refresh']))
            return await inbox(c,p,a)
        except httpx.HTTPStatusError as e:
            if e.response.status_code in (400,401,403): raise HTTPException(401,'Check mailbox permissions and reconnect.')
            raise HTTPException(502,'Mailbox unavailable. Retry later.')
        except (httpx.HTTPError,KeyError,ValueError):
            raise HTTPException(502,'Could not read mailbox. Retry later.')

class Example(BaseModel):
    text:str=Field(min_length=1,max_length=5000)
@app.post('/api/check')
def check(x:Example):
    return analyze(x.text)

@app.get('/')
@app.get('/demo')
def home(): return FileResponse(root/'dist/index.html')
app.mount('/',StaticFiles(directory=root/'dist'),name='static')
