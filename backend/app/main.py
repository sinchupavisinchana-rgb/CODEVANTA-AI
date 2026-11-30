
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.ai_engine.analyzer import CodeAnalyzer
from app.ai_engine.developer_tools import DeveloperTools


app = FastAPI(
    title="CODEVANTA AI",
    description="Intelligent AI-powered software engineering platform",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


class CodeRequest(BaseModel):
    code: str = Field(min_length=1, max_length=100000)


@app.get("/")
def home():
    return {
        "project": "CODEVANTA AI",
        "status": "online",
        "version": "2.0.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "CODEVANTA AI Backend",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/v1/dashboard")
def dashboard():
    return {
        "platform": "CODEVANTA AI",
        "total_tools": 8,
        "ai_engine": "ready",
        "modules": [
            "Code Generator",
            "Smart Debugger",
            "Code Explainer",
            "Code Reviewer",
            "Bug Predictor",
            "Test Generator",
            "Code Optimizer",
            "Developer Dashboard"
        ]
    }


@app.get("/api/v1/ai/status")
def ai_status():
    return {
        "engine": "CODEVANTA AI",
        "status": "operational",
        "mode": "local-static-analysis",
        "version": "2.0.0"
    }


@app.post("/api/v1/ai/analyze")
def analyze_code(request: CodeRequest):
    try:
        return CodeAnalyzer.analyze(request.code)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Code analysis failed."
        ) from error


@app.post("/api/v1/ai/debug")
def debug_code(request: CodeRequest):
    return DeveloperTools.debug(request.code)


@app.post("/api/v1/ai/review")
def review_code(request: CodeRequest):
    try:
        return DeveloperTools.review(request.code)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/api/v1/ai/explain")
def explain_code(request: CodeRequest):
    try:
        return DeveloperTools.explain(request.code)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/api/v1/ai/generate-tests")
def generate_tests(request: CodeRequest):
    try:
        return DeveloperTools.generate_tests(request.code)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
