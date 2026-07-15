from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from anthropic import Anthropic, APIError

from .. import models, schemas, auth
from ..config import settings
from ..database import get_db

router = APIRouter(prefix="/destinations", tags=["stories"])


def build_prompt(dest: models.Destination) -> str:
    status_phrase = {
        "dream": "a place they are still only dreaming about",
        "planned": "a trip they have started planning",
        "visited": "a place they have already been to",
    }.get(dest.status, "a place on their travel list")

    return f"""Write a short, evocative first-person mini travel story (120-180 words) for a
travel dream-board app called "Window Seat". The story is about {dest.place_name},
which the traveler calls "{dest.title}". This is {status_phrase}.

Traveler's own notes about why this place matters to them: "{dest.notes or 'no notes given'}"
Rough itinerary or plan, if any: "{dest.itinerary or 'none yet'}"

Write it as a warm, sensory, slightly wistful daydream — the kind of thing someone
would enjoy rereading before falling asleep. Do not use headings, bullet points, or
quotation marks around the whole thing. Return only the story text, nothing else."""


@router.post("/{destination_id}/story", response_model=schemas.StoryOut)
def generate_story(
    destination_id: str,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    dest = db.query(models.Destination).filter(models.Destination.id == destination_id).first()
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    if dest.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your dream")

    if not settings.ANTHROPIC_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="ANTHROPIC_API_KEY is not configured on the server (.env)",
        )

    client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    try:
        response = client.messages.create(
            model=settings.ANTHROPIC_MODEL,
            max_tokens=400,
            messages=[{"role": "user", "content": build_prompt(dest)}],
        )
        story = "".join(block.text for block in response.content if block.type == "text").strip()
    except APIError as e:
        raise HTTPException(status_code=502, detail=f"AI story generation failed: {e}")

    dest.ai_story = story
    db.commit()
    db.refresh(dest)
    return schemas.StoryOut(ai_story=dest.ai_story)
