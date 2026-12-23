from urllib.parse import urlsplit, parse_qs
from unittest.mock import patch
from fastapi.testclient import TestClient
import server, httpx, os

def provider(req):
    url=req.url.path
    if url.endswith('/token'):
        assert b'code_verifier=' in req.content or b'refresh_token=' in req.content
        d=dict(access_token='private',refresh_token='refresh',expires_in=30)
    else:
        assert req.headers['authorization']=='Bearer private'
        if url.endswith('/profile'): d=dict(emailAddress='test@example.org')
        elif url.endswith('/me'): d=dict(mail='other@example.org')
        elif url.endswith('inbox/messages'):
            d={'value':[dict(subject='Urgent',bodyPreview='share your OTP',receivedDateTime='2026-01-01T00:00:00Z')]}
        elif url.endswith('/messages'): d={'messages':[{'id':'123'}]}
        elif url.endswith('/123'):
            d=dict(snippet='share your OTP',internalDate='1234000000000',payload=dict(headers=[dict(name='Subject',value='Urgent')]))
        else: raise AssertionError(url)
    return httpx.Response(200,json=d)

real=httpx.AsyncClient
def mock(**kwargs):return real(transport=httpx.MockTransport(provider),**kwargs)
env={p.upper()+'_'+k:'fake' for p in server.providers for k in ['CLIENT_ID','CLIENT_SECRET']}
with TestClient(server.app,follow_redirects=False) as c,patch.dict(os.environ,env),patch.object(httpx,'AsyncClient',mock):
    assert c.post('/connect/google').status_code==403
    c.headers.update({'origin':server.origin})
    for p in server.providers:
        r=c.post('/connect/'+p)
        params=parse_qs(urlsplit(r.headers['location']).query)
        assert params['code_challenge_method']==['S256']
        url='/callback/'+p+'?code=fake&state='
        assert 'error' in c.get(url+'invalid').headers['location']
        assert c.get(url+params['state'][0]).headers['location']=='/'
        assert 'error' in c.get(url+params['state'][0]).headers['location']
        r=c.post('/api/scan/'+p)
        assert r.json()[0]['review'] and 'private' not in r.text
        assert 'private' not in c.get('/api/status').text
    assert len(c.get('/api/status').json()['accounts'])==2
    for p in server.providers:
        c.post('/disconnect/'+p)
        assert c.post('/api/scan/'+p).status_code==401
    assert c.post('/api/check',json={'text':'urgent verify now'}).json()['review']
print('Mock OAuth, refresh, inbox, disconnect, local scoring and access checks passed.')
