"""SkillVault API - skills verification and gig matching for informal workers."""

import os
import sqlite3
from contextlib import asynccontextmanager, contextmanager
from datetime import datetime, timezone
from typing import List

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB_PATH = os.getenv("DB_PATH", "skillvault.db")
PASS_MARK = int(os.getenv("PASS_MARK", "70"))
ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

# Answer key lives on the server only. "answer" is the index of the correct option.
QUESTIONS = {
    "plumbing": [
        {"q": "What most often causes a slow-draining sink?", "options": ["Low water pressure", "Hair and grease buildup", "A cracked pipe", "Wrong pipe size"], "answer": 1},
        {"q": "What is the purpose of a P-trap under a sink?", "options": ["Increase water pressure", "Block sewer gases while letting water through", "Filter drinking water", "Heat the water"], "answer": 1},
        {"q": "Which tool is used to clear a blocked drain?", "options": ["Hacksaw", "Drain auger", "Spirit level", "Soldering iron"], "answer": 1},
    ],
    "electrical": [
        {"q": "What should you do before working on a socket?", "options": ["Touch it to test it", "Switch off the circuit breaker", "Spray it with water", "Nothing, it is safe"], "answer": 1},
        {"q": "Which wire is normally green or green-yellow?", "options": ["Live", "Neutral", "Earth", "Switched live"], "answer": 2},
        {"q": "What does a residual current device (RCD) do?", "options": ["Stores energy", "Cuts power when current leaks to earth", "Boosts voltage", "Measures temperature"], "answer": 1},
    ],
    "cleaning": [
        {"q": "Why separate cleaning cloths by area (kitchen vs bathroom)?", "options": ["It looks neater", "To prevent cross-contamination", "It saves water", "It is required by law everywhere"], "answer": 1},
        {"q": "What should be done before applying a disinfectant?", "options": ["Dilute it with hot oil", "Clean the surface to remove dirt first", "Let it dry on a wet surface", "Mix it with bleach"], "answer": 1},
        {"q": "Which is the safest way to store cleaning chemicals?", "options": ["Beside food", "In original labelled containers, out of children's reach", "In unmarked bottles", "On open shelves above the stove"], "answer": 1},
    ],
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS workers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    location TEXT NOT NULL DEFAULT '',
    skill TEXT NOT NULL,
    score INTEGER,
    verified INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS gigs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    skill TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT '',
    budget INTEGER NOT NULL,
    created_at TEXT NOT NULL
);
"""


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    with get_db() as db:
        db.executescript(SCHEMA)
    yield


app = FastAPI(title="SkillVault API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


class WorkerIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=7, max_length=20)
    location: str = Field(default="", max_length=80)
    skill: str


class TestSubmit(BaseModel):
    answers: List[int]


class GigIn(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    skill: str
    location: str = Field(default="", max_length=80)
    budget: int = Field(gt=0, description="Budget in ZAR")


def check_skill(skill: str):
    if skill not in QUESTIONS:
        raise HTTPException(status_code=400, detail=f"Unknown skill. Choose from: {', '.join(QUESTIONS)}")


@app.get("/health")
def health():
    return {"status": "ok", "time": datetime.now(timezone.utc).isoformat()}


@app.get("/api/skills")
def list_skills():
    return {"skills": list(QUESTIONS.keys())}


@app.get("/api/tests/{skill}")
def get_test(skill: str):
    check_skill(skill)
    # Never send the answer key to the client
    return {"skill": skill, "questions": [{"q": x["q"], "options": x["options"]} for x in QUESTIONS[skill]]}


@app.post("/api/workers", status_code=201)
def create_worker(body: WorkerIn):
    check_skill(body.skill)
    phone = body.phone.replace(" ", "")
    with get_db() as db:
        exists = db.execute("SELECT id FROM workers WHERE phone = ?", (phone,)).fetchone()
        if exists:
            raise HTTPException(status_code=409, detail="This phone number is already registered")
        cur = db.execute(
            "INSERT INTO workers (name, phone, location, skill, created_at) VALUES (?, ?, ?, ?, ?)",
            (body.name.strip(), phone, body.location.strip(), body.skill, datetime.now(timezone.utc).isoformat()),
        )
        worker_id = cur.lastrowid
    return {"id": worker_id, "name": body.name, "skill": body.skill, "verified": False}


@app.get("/api/workers")
def list_workers(skill: str | None = None, verified_only: bool = Query(default=False)):
    sql = "SELECT id, name, location, skill, score, verified FROM workers WHERE 1=1"
    params: list = []
    if skill:
        check_skill(skill)
        sql += " AND skill = ?"
        params.append(skill)
    if verified_only:
        sql += " AND verified = 1"
    sql += " ORDER BY verified DESC, score DESC, id DESC LIMIT 100"
    with get_db() as db:
        rows = db.execute(sql, params).fetchall()
    return [dict(r) | {"verified": bool(r["verified"])} for r in rows]


@app.get("/api/workers/{worker_id}")
def get_worker(worker_id: int):
    with get_db() as db:
        row = db.execute(
            "SELECT id, name, location, skill, score, verified FROM workers WHERE id = ?", (worker_id,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Worker not found")
    return dict(row) | {"verified": bool(row["verified"])}


@app.post("/api/workers/{worker_id}/test")
def submit_test(worker_id: int, body: TestSubmit):
    with get_db() as db:
        row = db.execute("SELECT skill FROM workers WHERE id = ?", (worker_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Worker not found")
        questions = QUESTIONS[row["skill"]]
        if len(body.answers) != len(questions):
            raise HTTPException(status_code=400, detail=f"Expected {len(questions)} answers")

        correct = sum(1 for given, q in zip(body.answers, questions) if given == q["answer"])
        score = round(correct / len(questions) * 100)
        verified = score >= PASS_MARK

        db.execute(
            "UPDATE workers SET score = ?, verified = ? WHERE id = ?",
            (score, int(verified), worker_id),
        )
    return {"score": score, "verified": verified, "pass_mark": PASS_MARK}


@app.post("/api/gigs", status_code=201)
def create_gig(body: GigIn):
    check_skill(body.skill)
    with get_db() as db:
        cur = db.execute(
            "INSERT INTO gigs (title, skill, location, budget, created_at) VALUES (?, ?, ?, ?, ?)",
            (body.title.strip(), body.skill, body.location.strip(), body.budget, datetime.now(timezone.utc).isoformat()),
        )
        gig_id = cur.lastrowid
    return {"id": gig_id, **body.model_dump()}


@app.get("/api/gigs")
def list_gigs(skill: str | None = None):
    sql = "SELECT id, title, skill, location, budget, created_at FROM gigs WHERE 1=1"
    params: list = []
    if skill:
        check_skill(skill)
        sql += " AND skill = ?"
        params.append(skill)
    sql += " ORDER BY id DESC LIMIT 100"
    with get_db() as db:
        rows = db.execute(sql, params).fetchall()
    return [dict(r) for r in rows]
