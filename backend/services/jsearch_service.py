import httpx
import os

JSEARCH_HOST = "jsearch.p.rapidapi.com"

EXPERIENCE_MAP = {
    "entry_level": "under_3_years_experience,no_experience",
    "mid_level": "under_3_years_experience,more_than_3_years_experience",
    "senior_level": "more_than_3_years_experience",
}

async def search_jobs(
    query: str,
    location: str = "",
    employment_type: str = "",
    experience_level: str = "",
    date_posted: str = "",           # all, today, 3days, week, month
    remote_only: bool = False,
    page: int = 1,
) -> dict:
    api_key = os.getenv("JSEARCH_API_KEY")
    if not api_key:
        raise ValueError("JSEARCH_API_KEY not set")

    search_query = query
    if location:
        search_query += f" in {location}"

    params = {
        "query": search_query,
        "page": str(page),
        "num_pages": "1",
    }
    if remote_only:
        params["remote_jobs_only"] = "true"
    if employment_type:
        params["employment_types"] = employment_type
    if experience_level and experience_level in EXPERIENCE_MAP:
        params["job_requirements"] = EXPERIENCE_MAP[experience_level]
    if date_posted:
        params["date_posted"] = date_posted

    headers = {
        "x-rapidapi-host": JSEARCH_HOST,
        "x-rapidapi-key": api_key,
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.get(
            "https://jsearch.p.rapidapi.com/search",
            params=params,
            headers=headers,
        )
        resp.raise_for_status()
        return resp.json()


def normalize_job(raw: dict) -> dict:
    """Map JSearch's raw job object into a clean shape for the frontend."""
    return {
        "id": raw.get("job_id"),
        "title": raw.get("job_title"),
        "company": raw.get("employer_name"),
        "company_logo": raw.get("employer_logo"),
        "location": ", ".join(filter(None, [raw.get("job_city"), raw.get("job_state"), raw.get("job_country")])),
        "is_remote": raw.get("job_is_remote", False),
        "employment_type": raw.get("job_employment_type"),
        "posted_at": raw.get("job_posted_at_datetime_utc"),
        "salary_min": raw.get("job_min_salary"),
        "salary_max": raw.get("job_max_salary"),
        "salary_currency": raw.get("job_salary_currency"),
        "description": (raw.get("job_description") or "")[:400],
        "apply_link": raw.get("job_apply_link"),
        "source": raw.get("job_publisher"),
    }
