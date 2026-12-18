import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.core.config import Settings

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
CONTENT_TYPE_TO_EXT = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


async def read_validated_image(file: UploadFile, settings: Settings) -> tuple[str, bytes, str]:
    """Validate an uploaded image file and return (safe_filename, bytes, content_type)."""
    content_type = (file.content_type or "").lower()
    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in ALLOWED_EXTENSIONS:
        if content_type in CONTENT_TYPE_TO_EXT:
            suffix = CONTENT_TYPE_TO_EXT[content_type]
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported image format for '{file.filename or 'upload'}'",
            )

    if (
        content_type
        and not content_type.startswith("image/")
        and content_type != "application/octet-stream"
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid content type '{content_type}'",
        )

    data = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image is empty",
        )
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds {settings.max_upload_mb} MB limit",
        )

    safe_name = f"{uuid.uuid4().hex}{suffix}"
    return safe_name, data, content_type or "image/jpeg"


async def save_uploaded_images(files: list[UploadFile], settings: Settings) -> list[str]:
    """Validate and persist uploaded images, returning public /uploads/<filename> URLs."""
    upload_dir = settings.upload_dir
    upload_dir.mkdir(parents=True, exist_ok=True)

    saved_urls: list[str] = []
    for file in files:
        safe_name, data, _ = await read_validated_image(file, settings)
        target = upload_dir / safe_name
        target.write_bytes(data)
        saved_urls.append(f"/uploads/{safe_name}")
    return saved_urls
