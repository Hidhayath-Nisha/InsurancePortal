import logging
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field, TypeAdapter, ValidationError

logger = logging.getLogger(__name__)
env_file = Path(__file__).resolve().parent.parent / ".env"

columns = (
    "application_id,application_date,expiry_date,owner_name,phone,product,"
    "status,term_months,coverage,premium,policy_number,underwriting_status"
)
page_size = 500


class Application(BaseModel):
    application_id: str = Field(serialization_alias="id")
    application_date: date = Field(serialization_alias="date")
    expiry_date: date | None = Field(serialization_alias="expiryDate")
    owner_name: str | None = Field(serialization_alias="owner")
    phone: str | None
    product: str
    status: Literal[1, 2, 3]
    term_months: Literal[6, 12, 24] | None = Field(serialization_alias="term")
    coverage: int | None
    premium: int | None
    policy_number: str | None = Field(serialization_alias="policy")
    underwriting_status: str | None = Field(serialization_alias="underwritingStatus")


application_list = TypeAdapter(list[Application])


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    load_dotenv(env_file)
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = os.getenv("SUPABASE_KEY", "").strip()
    app.state.supabase = None
    if not url or not key:
        logger.warning("Set SUPABASE_URL and SUPABASE_KEY to enable the applications endpoint.")
        yield
        return

    headers = {"apikey": key}
    if key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {key}"

    async with httpx.AsyncClient(base_url=f"{url}/rest/v1/", headers=headers, timeout=10) as client:
        app.state.supabase = client
        yield


app = FastAPI(title="Insurance Application Management", lifespan=lifespan)


@app.get("/api/applications", response_model=list[Application])
async def list_applications(request: Request) -> list[Application]:
    client: httpx.AsyncClient | None = request.app.state.supabase
    if client is None:
        raise HTTPException(status_code=503, detail="The applications data source is not configured.")

    applications: list[Application] = []
    try:
        while True:
            response = await client.get(
                "mock_data",
                params={
                    "select": columns,
                    "order": "application_date.desc,application_id.asc",
                    "limit": page_size,
                    "offset": len(applications),
                },
            )
            response.raise_for_status()
            page = application_list.validate_json(response.content)
            if not page:
                return applications
            applications.extend(page)
    except httpx.HTTPStatusError as error:
        logger.warning("Supabase returned HTTP %s reading mock_data.", error.response.status_code)
    except httpx.RequestError:
        logger.warning("Could not reach Supabase while reading mock_data.")
    except ValidationError:
        logger.warning("Supabase returned data that does not match the application schema.")

    raise HTTPException(status_code=502, detail="Unable to load applications from Supabase.")
