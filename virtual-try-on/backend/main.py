import os
import io
import base64
import logging
from pathlib import Path
from typing import Optional, Dict, Any, Tuple

from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image, ImageDraw
import requests
import openai
import cv2
import numpy as np

# Google GenAI imports
try:
    from google import genai
    from google.genai import types as genai_types
    HAS_GOOGLE_GENAI = True
except ImportError:
    HAS_GOOGLE_GENAI = False

try:
    import google.generativeai as legacy_genai
    HAS_LEGACY_GENAI = True
except ImportError:
    HAS_LEGACY_GENAI = False

# Load environment variables
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env", override=True)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("virtual_try_on")

app = FastAPI(
    title="AI Virtual Dress Try-On API",
    description="Backend API for AI Virtual Dress Try-On supporting both Gemini and OpenAI providers",
    version="2.0.0",
)

# CORS setup
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
if FRONTEND_URL and FRONTEND_URL not in ALLOWED_ORIGINS:
    ALLOWED_ORIGINS.append(FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

DRESS_DESCRIPTIONS = {
    1: "wearing a chic lavender periwinkle square-neck ruched mini dress with thick shoulder straps, horizontal ruched gathering throughout the body, and a flattering bodycon fit",
    2: "wearing a vibrant crimson red sleeveless bubble hem mini dress with a deep V-neck ruched pleated bodice, red-and-white striped candy-stripe shoulder straps, and a voluminous puffy flared bubble skirt",
    3: "wearing a cream and soft pink floral marble watercolor cowl-neck mini dress with delicate criss-cross spaghetti straps, side drawstring ruching, and an asymmetrical tulip hemline",
    4: "wearing an indigo blue denim button-down short-sleeved mini shirt dress with a structured notched lapel collar, gold metallic buttons, dual chest flap pockets, and an A-line skirt",
    5: "wearing an elegant pastel sky-blue cowl-neck maxi dress with delicate sheer ruffled flutter trim along the shoulders and sides, a draped bodice, and a flowing silhouette",
    6: "wearing a soft dusty rose pink sleeveless high-neck A-line dress with a corset-pleated cinch waistband, side tie accents, and a flared pleated midi skirt",
    7: "wearing a rich deep burgundy wine red long-sleeved structured blazer trench dress with tailored notched lapel collar, matching fabric belt with buckle, and a pleated skirt",
    8: "wearing an elegant jet black silk satin sleeveless slip dress with a clean minimalist neckline and sleek fluid drape",
    9: "wearing a luxurious jewel-tone emerald green silk satin slip dress with a draped cowl neckline and delicate thin shoulder straps",
    10: "wearing a modern classic pure white minimalist sleeveless column dress with clean boatneck tailoring and a sleek silhouette",
}


def get_configured_providers() -> Dict[str, Any]:
    """
    Dynamically reloads environment and determines available AI providers.
    Supports Gemini and OpenAI seamlessly.
    """
    load_dotenv(dotenv_path=BASE_DIR / ".env", override=True)
    
    openai_key = os.getenv("OPENAI_API_KEY", "").strip().strip('"').strip("'")
    gemini_key = (
        os.getenv("GEMINI_API_KEY", "").strip().strip('"').strip("'")
        or os.getenv("GOOGLE_API_KEY", "").strip().strip('"').strip("'")
    )
    
    has_openai = bool(openai_key and not openai_key.startswith("your_openai_api_key"))
    has_gemini = bool(gemini_key and not gemini_key.startswith("your_gemini_api_key"))
    
    pref = os.getenv("AI_PROVIDER", "auto").strip().lower()
    
    if pref == "gemini" and has_gemini:
        active = "gemini"
    elif pref == "openai" and has_openai:
        active = "openai"
    elif has_gemini and not has_openai:
        active = "gemini"
    elif has_openai and not has_gemini:
        active = "openai"
    elif has_gemini and has_openai:
        # Both are configured: default to preferred or Gemini
        active = "gemini" if pref == "gemini" else "openai"
    else:
        active = "none"
        
    return {
        "openai_configured": has_openai,
        "gemini_configured": has_gemini,
        "active_provider": active,
        "openai_key": openai_key if has_openai else None,
        "gemini_key": gemini_key if has_gemini else None,
    }


def find_dress_image_path(dress_id: int) -> Optional[Path]:
    """
    Search candidate locations for the dress image file.
    """
    candidate_dirs = [
        BASE_DIR.parent / "frontend" / "public" / "dresses",
        BASE_DIR / "public" / "dresses",
        BASE_DIR / "static" / "dresses",
        BASE_DIR / "dresses",
        Path.cwd() / "frontend" / "public" / "dresses",
        Path.cwd() / "public" / "dresses",
        Path.cwd() / "dresses",
    ]

    filename = f"dress-{dress_id}.jpg"
    for directory in candidate_dirs:
        candidate_file = directory / filename
        if candidate_file.is_file():
            return candidate_file

    for ext in [".jpeg", ".png", ".webp"]:
        alt_filename = f"dress-{dress_id}{ext}"
        for directory in candidate_dirs:
            candidate_file = directory / alt_filename
            if candidate_file.is_file():
                return candidate_file

    return None


def prepare_masked_image_for_openai(user_img_bytes: bytes) -> Tuple[bytes, bytes]:
    """
    Creates an image and a mask for OpenAI edit with OpenCV face boundary protection.
    - Locks face, hair, ears, and gender in the opaque mask.
    - Inpaints ONLY the clothing region below the chin/neck downwards.
    """
    with Image.open(io.BytesIO(user_img_bytes)) as img:
        img_rgba = img.convert("RGBA")
        target_size = (1024, 1024)
        
        # Center the user photo on square canvas
        canvas = Image.new("RGBA", target_size, (255, 255, 255, 255))
        img_rgba.thumbnail(target_size, Image.Resampling.LANCZOS)
        offset = (
            (target_size[0] - img_rgba.size[0]) // 2,
            (target_size[1] - img_rgba.size[1]) // 2
        )
        canvas.paste(img_rgba, offset, img_rgba)

        # Create mask: fully opaque black (alpha=255 means PRESERVE original image)
        mask = Image.new("RGBA", target_size, (0, 0, 0, 255))
        mask_draw = ImageDraw.Draw(mask)
        
        w, h = img_rgba.size
        top_start = offset[1] + int(h * 0.32)
        
        try:
            np_img = np.array(img_rgba.convert("RGB"))
            gray = cv2.cvtColor(np_img, cv2.COLOR_RGB2GRAY)
            face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=4, minSize=(30, 30))
            
            if len(faces) > 0:
                max_face_bottom = max([y + fh for (fx, y, fw, fh) in faces])
                top_start = offset[1] + max_face_bottom + int(faces[0][3] * 0.12)
                logger.info(f"OpenCV Face detected. Preserving head region above y={top_start}.")
        except Exception as e:
            logger.warning(f"OpenCV face detection fallback: {e}")
            top_start = offset[1] + int(h * 0.32)

        left = max(0, offset[0] + int(w * 0.05))
        right = min(1024, offset[0] + int(w * 0.95))
        bottom = min(1024, offset[1] + int(h * 0.99))
        
        if top_start < bottom:
            mask_draw.rectangle([left, top_start, right, bottom], fill=(0, 0, 0, 0))
        
        img_buf = io.BytesIO()
        canvas.save(img_buf, format="PNG", optimize=True, compress_level=6)
        
        mask_buf = io.BytesIO()
        mask.save(mask_buf, format="PNG", optimize=True, compress_level=6)
        
        return img_buf.getvalue(), mask_buf.getvalue()


def build_try_on_prompt(dress_id: int) -> str:
    """
    Returns high-fidelity virtual try-on prompt tailored to the selected dress.
    """
    dress_detail = DRESS_DESCRIPTIONS.get(
        dress_id,
        "wearing the selected fashionable designer dress with natural draping"
    )
    return (
        f"A photorealistic fashion studio photograph of this exact person {dress_detail}. "
        "Strictly preserve the person's exact face, facial features, facial structure, skin tone, hairstyle, and gender completely identical to the reference. "
        "The dress is perfectly fitted to the body with authentic fabric textures, realistic folds, creases, natural shadows, and lighting. "
        "High-end luxury fashion photoshoot, impeccable garment detail, flawless realistic drape."
    )


async def execute_openai_try_on(user_image_bytes: bytes, dress_id: int, api_key: str) -> str:
    """
    Calls OpenAI Image Editing API.
    """
    user_img_png, mask_png = prepare_masked_image_for_openai(user_image_bytes)
    client = openai.OpenAI(api_key=api_key)
    prompt = build_try_on_prompt(dress_id)
    preferred_model = os.getenv("OPENAI_IMAGE_MODEL", "gpt-image-2").strip()

    logger.info(f"Invoking OpenAI virtual try-on with model '{preferred_model}'...")
    
    image_file = io.BytesIO(user_img_png)
    image_file.name = "person.png"

    mask_file = io.BytesIO(mask_png)
    mask_file.name = "mask.png"

    response = client.images.edit(
        model=preferred_model,
        image=image_file,
        mask=mask_file,
        prompt=prompt,
        n=1,
        size="1024x1024",
    )

    if response and response.data:
        first_item = response.data[0]
        if getattr(first_item, "b64_json", None):
            return f"data:image/png;base64,{first_item.b64_json}"
        elif getattr(first_item, "url", None):
            img_resp = requests.get(first_item.url, timeout=30)
            if img_resp.status_code == 200:
                encoded = base64.b64encode(img_resp.content).decode("utf-8")
                return f"data:image/png;base64,{encoded}"

    raise RuntimeError("OpenAI returned an empty image response.")


async def execute_gemini_try_on(user_image_bytes: bytes, dress_image_bytes: bytes, dress_id: int, api_key: str) -> str:
    """
    Calls Google Gemini Multimodal Image Generation API with person photo and dress reference.
    """
    prompt = (
        f"You are an expert AI fashion stylist and photorealistic dress fitting engine.\n\n"
        f"Goal: {build_try_on_prompt(dress_id)}\n\n"
        "Input Image 1: The person photograph. Keep their exact face, facial features, hair, skin tone, gender, and pose completely identical.\n"
        "Input Image 2: The dress garment. Transfer this exact dress onto the person seamlessly with natural fabric drape and folds.\n"
        "Output: Generate only the photorealistic virtual try-on photograph."
    )
    
    person_pil = Image.open(io.BytesIO(user_image_bytes)).convert("RGB")
    dress_pil = Image.open(io.BytesIO(dress_image_bytes)).convert("RGB")

    models_to_try = [
        os.getenv("GEMINI_IMAGE_MODEL", "gemini-2.5-flash-image").strip(),
        "gemini-2.5-flash-image",
        "gemini-3.1-flash-image",
        "gemini-3.1-flash-lite-image",
        "imagen-3.0-generate-002",
    ]
    # Remove duplicates while preserving order
    models_to_try = list(dict.fromkeys(models_to_try))

    # Try Google GenAI SDK
    if HAS_GOOGLE_GENAI:
        client = genai.Client(api_key=api_key)
        for model_name in models_to_try:
            try:
                logger.info(f"Invoking Gemini try-on with model '{model_name}'...")
                
                # Multimodal generate_content with images and prompt
                response = client.models.generate_content(
                    model=model_name,
                    contents=[
                        prompt,
                        person_pil,
                        dress_pil,
                    ]
                )
                
                if response and response.candidates:
                    for candidate in response.candidates:
                        if candidate.content and candidate.content.parts:
                            for part in candidate.content.parts:
                                if getattr(part, 'inline_data', None) and part.inline_data.data:
                                    mime = part.inline_data.mime_type or "image/png"
                                    encoded = base64.b64encode(part.inline_data.data).decode("utf-8")
                                    return f"data:{mime};base64,{encoded}"
                                    
            except Exception as e:
                logger.warning(f"Gemini model '{model_name}' response: {e}")
                err_str = str(e)
                if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                    raise RuntimeError(f"Gemini API quota exceeded (free tier image generation limit: 0). Enable billing on aistudio.google.com or use OPENAI_API_KEY: {e}")
                continue

    raise RuntimeError("Unable to generate try-on image with Gemini. Please check your GEMINI_API_KEY or billing.")


@app.get("/api/health")
async def health_check():
    """
    Health check endpoint reporting status of both AI providers.
    """
    providers = get_configured_providers()
    return {
        "status": "online",
        "service": "AI Virtual Dress Try-On API",
        "openai_configured": providers["openai_configured"],
        "gemini_configured": providers["gemini_configured"],
        "active_provider": providers["active_provider"],
        "version": "2.0.0"
    }


@app.get("/api/dresses-status")
async def dresses_status():
    """
    Returns the availability status of all 10 dress images.
    """
    results = {}
    for i in range(1, 11):
        path = find_dress_image_path(i)
        results[f"dress-{i}"] = {
            "found": path is not None,
            "path": str(path) if path else None
        }
    return {"dresses": results}


@app.post("/api/try-on")
async def try_on_dress(
    user_image: UploadFile = File(..., description="Uploaded user photo"),
    dress_id: int = Form(..., description="Selected dress ID (1-10)"),
):
    """
    Processes a virtual try-on request supporting both Gemini and OpenAI with automatic fallback.
    """
    # 1. Validate Dress ID
    if not (1 <= dress_id <= 10):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False,
                "error": "Invalid dress ID. Please select a dress between 1 and 10."
            }
        )

    # 2. Validate User Image File Presence
    if not user_image or not user_image.filename:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False,
                "error": "No user image provided. Please upload a photo."
            }
        )

    # 3. Validate File Extension & Content-Type
    file_ext = Path(user_image.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS and (user_image.content_type not in ALLOWED_MIME_TYPES):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False,
                "error": "Please upload a valid JPG, JPEG, PNG, or WEBP image."
            }
        )

    # 4. Read User Image Bytes & Validate File Size
    try:
        user_image_bytes = await user_image.read()
    except Exception as e:
        logger.error(f"Error reading uploaded file: {e}")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False,
                "error": "Unable to read the uploaded image file. Please try again."
            }
        )

    if len(user_image_bytes) == 0:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False,
                "error": "Uploaded file is empty. Please select a valid photo."
            }
        )

    if len(user_image_bytes) > MAX_FILE_SIZE_BYTES:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False,
                "error": "Uploaded image exceeds the 10 MB limit. Please upload a smaller file."
            }
        )

    # 5. Locate Selected Dress Image
    dress_path = find_dress_image_path(dress_id)
    if not dress_path or not dress_path.exists():
        logger.error(f"Dress image not found for dress_id={dress_id}")
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={
                "success": False,
                "error": f"Selected dress image (dress-{dress_id}.jpg) was not found on server."
            }
        )

    try:
        with open(dress_path, "rb") as f:
            dress_image_bytes = f.read()
    except Exception as e:
        logger.error(f"Error reading dress image {dress_path}: {e}")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "error": "Failed to read the dress image asset from server."
            }
        )

    # 6. Check Configured Providers (Gemini or OpenAI)
    providers = get_configured_providers()
    active_provider = providers["active_provider"]
    
    if active_provider == "none":
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "error": (
                    "No AI API key is configured. Please add either your GEMINI_API_KEY or "
                    "OPENAI_API_KEY to backend/.env to enable virtual try-on."
                )
            }
        )

    generated_base64: Optional[str] = None
    last_error_message = ""

    # Strategy: Try primary provider, fallback to alternative if both keys are present
    order = []
    if active_provider == "gemini":
        order.append("gemini")
        if providers["openai_configured"]:
            order.append("openai")
    elif active_provider == "openai":
        order.append("openai")
        if providers["gemini_configured"]:
            order.append("gemini")

    for prov in order:
        try:
            if prov == "gemini":
                logger.info("Executing virtual try-on with Gemini...")
                generated_base64 = await execute_gemini_try_on(
                    user_image_bytes=user_image_bytes,
                    dress_image_bytes=dress_image_bytes,
                    dress_id=dress_id,
                    api_key=providers["gemini_key"]
                )
                if generated_base64:
                    break
            elif prov == "openai":
                logger.info("Executing virtual try-on with OpenAI...")
                generated_base64 = await execute_openai_try_on(
                    user_image_bytes=user_image_bytes,
                    dress_id=dress_id,
                    api_key=providers["openai_key"]
                )
                if generated_base64:
                    break
        except openai.AuthenticationError as e:
            logger.error(f"OpenAI Authentication Error: {e}")
            last_error_message = "Invalid OpenAI API Key. Please verify the OPENAI_API_KEY in backend/.env."
        except openai.RateLimitError as e:
            logger.error(f"OpenAI Rate Limit Error: {e}")
            last_error_message = "OpenAI quota or credits exceeded. Please check your account credits."
        except openai.BadRequestError as e:
            logger.warning(f"OpenAI BadRequestError: {e}")
            last_error_message = str(e)
        except Exception as e:
            logger.error(f"Provider '{prov}' error: {e}")
            last_error_message = str(e)

    # 7. Return Result
    if generated_base64:
        return {
            "success": True,
            "image": generated_base64,
        }
    else:
        if "resource_exhausted" in last_error_message.lower() or "quota" in last_error_message.lower() or "billing" in last_error_message.lower() or "limit: 0" in last_error_message.lower():
            user_friendly_msg = "AI Quota Exceeded. Note: Gemini Free Tier has 0 quota for image generation (requires billing on Google AI Studio), or you can use your OPENAI_API_KEY."
        elif "safety" in last_error_message.lower() or "moderation" in last_error_message.lower() or "rejected by the safety" in last_error_message.lower():
            user_friendly_msg = "The uploaded photo was flagged by the AI safety filter (e.g. shirtless/exposed skin). Please upload a standard clothed full-body or portrait photo."
        elif "api_key_invalid" in last_error_message.lower() or "invalid api key" in last_error_message.lower() or "authentication" in last_error_message.lower() or "unauthorized" in last_error_message.lower():
            user_friendly_msg = "Invalid AI API Key. Please check your backend/.env configuration."
        elif last_error_message:
            user_friendly_msg = last_error_message
        
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "error": user_friendly_msg
            }
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
