"""Source-grounded retrieval service; no LLM provider or personal-data collection."""
import json, os, re, secrets
from pathlib import Path
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
app=FastAPI(title='Hadapsar source retrieval', docs_url=None, redoc_url=None, openapi_url=None)
root=Path(__file__).resolve().parent.parent/'content'
routes=json.loads((root/'routes.json').read_text(encoding='utf-8'))
pages=[(r,json.loads((root/'pages'/(r['slug'].replace('/','__')+'.json')).read_text(encoding='utf-8'))) for r in routes]
class Query(BaseModel):
    query:str=Field(min_length=1,max_length=200)
@app.get('/health')
def health():return {'status':'ok','mode':'source_retrieval','campus':'hadapsar'}
@app.post('/v1/search')
def search(body:Query, authorization:str=Header(default='')):
    token=os.environ.get('LEXICON_AI_TOKEN','')
    if not token:raise HTTPException(503,'Service not configured')
    if not secrets.compare_digest(authorization,'Bearer '+token):raise HTTPException(401,'Unauthorized')
    words=set(re.findall(r'\w+',body.query.casefold()))
    matches=[]
    for route,page in pages:
        text=page['text'];score=sum(4*(w in page['title'].casefold())+(w in text.casefold()) for w in words)
        if score:matches.append((score,{'title':page['title'],'href':'/'+route['slug']+'/','source':page['source'],'excerpt':text[:320]}))
    matches.sort(key=lambda x:x[0],reverse=True)
    return {'mode':'source_retrieval','results':[x[1] for x in matches[:5]],'note':'Captured source material; confirm time-sensitive information with the school.'}
