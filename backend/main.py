import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.seed import seed_demo_data
from app.db.session import SessionDep, engine
from app.models import Base  # noqa: F401 - imports all models into Base.metadata
from app.routers import books, health, loans, members, summary

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None]:
    # Demo-friendly schema creation. Swap for Alembic migrations in production.
    # Failures are logged but do not stop liveness so readiness can report them.
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        await seed_demo_data()
    except Exception:
        logger.exception("Database initialization failed; readiness will report unavailable")
    yield
    await engine.dispose()


app = FastAPI(
    title=settings.app_name,
    description=settings.app_description,
    version=settings.app_version,
    debug=settings.debug,
    lifespan=lifespan,
)

if settings.cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(health.router)
app.include_router(books.router)
app.include_router(members.router)
app.include_router(loans.router)
app.include_router(summary.router)


@app.get("/api", include_in_schema=False)
async def api_root() -> dict[str, str]:
    return {"name": settings.app_name, "version": settings.app_version, "docs": "/docs"}


# Legacy paths kept so existing healthchecks keep working.
@app.get("/health", include_in_schema=False)
async def legacy_liveness() -> dict[str, str]:
    return await health.liveness()


@app.get("/health/ready", include_in_schema=False)
async def legacy_readiness(session: SessionDep) -> dict[str, str]:
    return await health.readiness(session)
