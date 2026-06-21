from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import io

from services.resume_generator import generate_resume_docx
from database import get_supabase

router = APIRouter()


class ExperienceItem(BaseModel):
    title: str = ""
    company: str = ""
    location: str = ""
    start: str = ""
    end: str = ""
    bullets: list[str] = []


class EducationItem(BaseModel):
    degree: str = ""
    school: str = ""
    location: str = ""
    start: str = ""
    end: str = ""
    details: str = ""


class ProjectItem(BaseModel):
    name: str = ""
    description: str = ""
    bullets: list[str] = []
    link: str = ""


class ResumeData(BaseModel):
    full_name: str
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    portfolio: str = ""
    summary: str = ""
    experience: list[ExperienceItem] = []
    education: list[EducationItem] = []
    skills: dict[str, list[str]] = {}
    projects: list[ProjectItem] = []
    certifications: list[str] = []


class GenerateRequest(BaseModel):
    resume_data: ResumeData
    template_id: str = "classic"
    clerk_user_id: Optional[str] = None
    title: Optional[str] = "My Resume"


@router.post("/generate")
async def generate_resume(req: GenerateRequest):
    try:
        data_dict = req.resume_data.model_dump()
        docx_bytes = generate_resume_docx(data_dict)
    except Exception as e:
        raise HTTPException(500, f"Resume generation failed: {str(e)}")

    # Save metadata to Supabase (best-effort)
    if req.clerk_user_id:
        try:
            sb = get_supabase()
            profile = sb.table("profiles").select("id").eq("clerk_user_id", req.clerk_user_id).single().execute()
            if profile.data:
                sb.table("built_resumes").insert({
                    "user_id": profile.data["id"],
                    "title": req.title,
                    "template_id": req.template_id,
                    "resume_data": data_dict,
                }).execute()
        except Exception:
            pass

    filename = f"{req.resume_data.full_name.replace(' ', '_')}_Resume.docx"

    return StreamingResponse(
        io.BytesIO(docx_bytes),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
