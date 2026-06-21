from groq import Groq
import json
import os

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "llama-3.3-70b-versatile"


def ats_check(resume_text: str, job_description: str) -> dict:
    prompt = f"""You are an expert ATS (Applicant Tracking System) analyzer.

Analyze the resume against the job description and return ONLY a valid JSON object with exactly these fields (no markdown, no explanation, no code fences):
{{
  "score": <integer 0-100>,
  "matched_keywords": ["keyword1", "keyword2"],
  "missing_keywords": ["keyword1", "keyword2"],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
}}

Scoring guide:
85-100: Excellent match
70-84: Good match, minor gaps
50-69: Moderate match, significant gaps
Below 50: Poor match, major revision needed

RESUME:
{resume_text[:4000]}

JOB DESCRIPTION:
{job_description[:3000]}

Return ONLY the JSON object."""

    response = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=1000,
    )

    raw = response.choices[0].message.content.strip()

    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    return json.loads(raw)