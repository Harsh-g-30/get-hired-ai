from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from typing import Optional

from services.ai_service import ats_check
from services.resume_parser import parse_resume_file
from database import get_supabase

router = APIRouter()


class ATSResult(BaseModel):
    score: int
    matched_keywords: list[str]
    missing_keywords: list[str]
    suggestions: list[str]


@router.post("/check", response_model=ATSResult)
async def check_ats(
    job_description: str = Form(...),
    resume_file: Optional[UploadFile] = File(None),
    resume_text: Optional[str] = Form(None),
    clerk_user_id: Optional[str] = Form(None),
):
    if resume_file:
        content = await resume_file.read()
        text = parse_resume_file(content, resume_file.filename or "")
    elif resume_text:
        text = resume_text
    else:
        raise HTTPException(400, "Provide resume_file or resume_text")

    if not text.strip():
        raise HTTPException(400, "Could not extract text from resume")

    try:
        result = ats_check(text, job_description)
    except Exception as e:
        raise HTTPException(500, f"AI analysis failed: {str(e)}")

    if clerk_user_id:
        try:
            sb = get_supabase()
            profile = sb.table("profiles").select("id").eq("clerk_user_id", clerk_user_id).single().execute()
            print("PROFILE LOOKUP:", profile.data)
            if profile.data:
                insert_result = sb.table("ats_checks").insert({
                    "user_id": profile.data["id"],
                    "resume_text": text[:5000],
                    "job_description": job_description[:5000],
                    "score": result["score"],
                    "matched_keywords": result["matched_keywords"],
                    "missing_keywords": result["missing_keywords"],
                    "suggestions": result["suggestions"],
                }).execute()
                print("INSERT RESULT:", insert_result)
        except Exception as e:
            print("SAVE ERROR:", repr(e))

    return ATSResult(**result)