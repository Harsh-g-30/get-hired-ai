from fastapi import APIRouter, HTTPException, Query
from typing import Optional

from services.jsearch_service import search_jobs, normalize_job

router = APIRouter()


@router.get("/search")
async def search(
    query: str = Query(..., description="Job title or keywords"),
    location: str = Query(""),
    employment_type: str = Query(""),
    experience_level: str = Query(""),
    date_posted: str = Query(""),
    remote_only: bool = Query(False),
    page: int = Query(1, ge=1),
):
    try:
        raw = await search_jobs(
            query=query,
            location=location,
            employment_type=employment_type,
            experience_level=experience_level,
            date_posted=date_posted,
            remote_only=remote_only,
            page=page,
        )
    except Exception as e:
        raise HTTPException(500, f"Job search failed: {str(e)}")

    jobs = [normalize_job(j) for j in raw.get("data", [])]
    return {"total": len(jobs), "jobs": jobs}
