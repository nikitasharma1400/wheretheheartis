from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import settings
from .database import Base, engine
from .routers import auth, destinations, uploads, stories

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Window Seat API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(destinations.router)
app.include_router(uploads.router)
app.include_router(stories.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Window Seat API"}
