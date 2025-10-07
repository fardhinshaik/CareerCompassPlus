import os
import io
import json
from typing import List

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
from dotenv import load_dotenv

import numpy as np
from sentence_transformers import SentenceTransformer, util
import spacy

load_dotenv()

MONGODB_URI = os.getenv('MONGODB_URI')
MONGODB_DB = os.getenv('MONGODB_DB', 'careercompass')

client = MongoClient(MONGODB_URI) if MONGODB_URI else None
db = client[MONGODB_DB] if client else None

app = FastAPI(title='CareerCompass+ AI Service', version='1.0.0')
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv('CORS_ORIGIN', '*').split(','),
    allow_credentials=True,
    allow_methods=["*"]
    ,
    allow_headers=["*"]
)

try:
    nlp = spacy.load('en_core_web_sm')
except Exception:
    # Fallback: download model if not present in container exec
    from spacy.cli import download
    download('en_core_web_sm')
    nlp = spacy.load('en_core_web_sm')

model = SentenceTransformer(os.getenv('EMBEDDING_MODEL', 'all-MiniLM-L6-v2'))

class RecommendResponse(BaseModel):
    recommendations: List[dict]
    missing_skills: List[str]
    trending_skills: List[str]

SKILL_HINTS = set([
    'python','java','javascript','typescript','react','node','express','mongodb','sql','postgres','docker','kubernetes','aws','azure','gcp','ml','machine learning','nlp','spacy','pandas','numpy','scikit-learn','tensorflow','pytorch','git','linux','html','css','tailwind','fastapi'
])

def extract_skills(text: str) -> List[str]:
    doc = nlp(text)
    tokens = {t.lemma_.lower() for t in doc if not t.is_stop and t.is_alpha}
    # heuristic: intersect with known hints + frequent nouns
    chunks = {c.text.lower() for c in doc.noun_chunks}
    skills = (tokens | chunks) & SKILL_HINTS
    return sorted(skills)

def get_jobs_corpus(limit: int = 500):
    if not db:
        return []
    cur = db.jobs.find({}, { 'title': 1, 'company': 1, 'description': 1, 'skills': 1, 'url': 1 }).sort('createdAt', -1).limit(limit)
    rows = []
    for j in cur:
        text = ' '.join(filter(None, [j.get('title',''), j.get('company',''), j.get('description',''), ' '.join(j.get('skills', []))]))
        rows.append({ 'id': str(j.get('_id')), 'url': j.get('url'), 'title': j.get('title'), 'company': j.get('company'), 'skills': j.get('skills', []), 'text': text })
    return rows

@app.get('/health')
def health():
    return { 'ok': True, 'service': 'ai', 'ready': bool(db is not None) }

@app.post('/analyze/resume', response_model=RecommendResponse)
async def analyze_resume(file: UploadFile = File(...)):
    if file.content_type not in ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain']:
        raise HTTPException(status_code=400, detail='Unsupported file type')
    content = await file.read()
    text = content.decode('utf-8', errors='ignore')
    skills = extract_skills(text)

    jobs = get_jobs_corpus(limit=500)
    if not jobs:
        return RecommendResponse(recommendations=[], missing_skills=[], trending_skills=[])

    resume_emb = model.encode(text, convert_to_tensor=True, normalize_embeddings=True)
    job_embs = model.encode([j['text'] for j in jobs], convert_to_tensor=True, normalize_embeddings=True)
    sims = util.cos_sim(resume_emb, job_embs).cpu().numpy().flatten()

    top_idx = np.argsort(-sims)[:5]
    recommendations = []
    seen = set()
    for idx in top_idx:
        row = jobs[int(idx)]
        if row['id'] in seen:
            continue
        seen.add(row['id'])
        recommendations.append({
            'jobId': row['id'],
            'title': row['title'],
            'company': row['company'],
            'url': row['url'],
            'similarity': float(sims[int(idx)])
        })

    # Trending skills (last N jobs by frequency)
    skill_freq = {}
    for j in jobs:
        for s in j.get('skills', []):
            k = s.lower()
            skill_freq[k] = skill_freq.get(k, 0) + 1
    trending = sorted(skill_freq.keys(), key=lambda k: -skill_freq[k])[:10]

    missing = sorted(set(trending) - set(skills))[:10]

    return RecommendResponse(recommendations=recommendations, missing_skills=missing, trending_skills=trending[:10])


