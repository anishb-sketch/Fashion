# 👗 AI Virtual Dress Try-On Web Application

A full-stack, production-ready MVP for an **AI Virtual Dress Try-On** fashion platform. Users can browse a curated collection of 10 designer dresses, upload a full-body photo, and generate photorealistic virtual try-on images powered by OpenAI image editing and FastAPI.

---

## 🌟 Features

- **10 Designer Dresses Catalog**: Static dresses loaded instantly without external API dependency.
- **Smart Image Upload**: Drag-and-drop or click-to-upload full-body photo with instant preview, format validation (`JPG`, `JPEG`, `PNG`, `WEBP`), and file size limits (up to 10MB).
- **Photorealistic AI Try-On**: Seamlessly replaces clothing while preserving face, identity, hair, skin tone, and body pose using OpenAI's image generation/editing API.
- **Interactive Results Hub**: View high-resolution try-on result alongside reference garments, download result image instantly with one click, or try on another dress using the same uploaded photo.
- **Fashion E-Commerce Aesthetic**: Designed with a luxury atelier aesthetic, smooth animations, glassmorphism headers, and mobile/tablet/desktop responsive layouts.
- **Strict Data Privacy**: In-memory ephemeral image processing on the backend—user photos are never stored to disk or exposed to the frontend.

---

## 📁 Project Structure

```text
virtual-try-on/
│
├── frontend/
│   ├── public/
│   │   └── dresses/
│   │       ├── dress-1.jpg
│   │       ├── dress-2.jpg
│   │       ├── dress-3.jpg
│   │       ├── dress-4.jpg
│   │       ├── dress-5.jpg
│   │       ├── dress-6.jpg
│   │       ├── dress-7.jpg
│   │       ├── dress-8.jpg
│   │       ├── dress-9.jpg
│   │       └── dress-10.jpg
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── DressCard.tsx
│   │   │   ├── DressGrid.tsx
│   │   │   ├── ImageUpload.tsx
│   │   │   ├── TryOnButton.tsx
│   │   │   └── ResultView.tsx
│   │   │
│   │   ├── data/
│   │   │   └── dresses.ts
│   │   │
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.ts
│   ├── .env
│   └── .env.example
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

## 🔑 Where to Put Your OpenAI API Key

1. Open `backend/.env` (or copy from `backend/.env.example`):
   ```env
   OPENAI_API_KEY=sk-proj-yourActualOpenAiApiKeyHere
   FRONTEND_URL=http://localhost:5173
   OPENAI_IMAGE_MODEL=gpt-image-2
   ```
2. Replace `your_openai_api_key_here` with your real OpenAI API Key.
3. *Security Note:* The OpenAI API key is read exclusively by FastAPI and is **never** exposed to the frontend client.

---

## 🖼️ Where to Put the 10 Dress Images

Place your 10 high-resolution dress photos in:
```text
frontend/public/dresses/
```

With the exact filenames:
1. `dress-1.jpg` (Cider Square Neck Dress)
2. `dress-2.jpg` (Staud Loren Ruched Dress)
3. `dress-3.jpg` (Ruched Floral Mini Dress)
4. `dress-4.jpg` (Self-Portrait Denim Dress)
5. `dress-5.jpg` (Cowl Neck Blue Dress)
6. `dress-6.jpg` (Pink Flared Dress)
7. `dress-7.jpg` (Norma Kamali Belted Dress)
8. `dress-8.jpg` (Elegant Black Dress)
9. `dress-9.jpg` (Red Evening Dress)
10. `dress-10.jpg` (Classic White Dress)

> High-quality placeholder images are included by default so the application starts immediately without errors.

---

## 🚀 Step-by-Step Setup & Run Instructions (Windows)

### 1. Backend Setup & Run

Open PowerShell in the `virtual-try-on/backend` directory:

```powershell
# Navigate to backend directory
cd virtual-try-on/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment on Windows
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Ensure .env contains your OpenAI API Key
# Start FastAPI backend server on port 8000
uvicorn main:app --reload --port 8000
```

Backend will be live at `http://localhost:8000`.
You can view interactive Swagger documentation at `http://localhost:8000/docs`.

---

### 2. Frontend Setup & Run

Open a second PowerShell window in the `virtual-try-on/frontend` directory:

```powershell
# Navigate to frontend directory
cd virtual-try-on/frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Frontend will be live at `http://localhost:5173`.

---

## 📡 API Endpoints

### `POST /api/try-on`
Performs the AI virtual try-on workflow.

- **Request Type**: `multipart/form-data`
- **Parameters**:
  - `user_image` (UploadFile): User reference photo (`.jpg`, `.jpeg`, `.png`, `.webp`, max 10MB)
  - `dress_id` (int): Selected dress identifier (integer `1` to `10`)

- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
  }
  ```

- **Error Response (400 / 401 / 500)**:
  ```json
  {
    "success": false,
    "error": "Human-readable error message explaining the issue"
  }
  ```

### `GET /api/health`
Checks backend status and whether OpenAI API key is configured.

- **Success Response**:
  ```json
  {
    "status": "online",
    "service": "AI Virtual Dress Try-On API",
    "openai_configured": true,
    "version": "1.0.0"
  }
  ```

---

## 🤖 OpenAI Model Configuration

By default, the backend requests `gpt-image-2` with automatic graceful fallback to `dall-e-2` depending on your account permissions:
- Configure model preference in `backend/.env`:
  ```env
  OPENAI_IMAGE_MODEL=gpt-image-2
  ```
- The prompt enforces identity preservation, exact garment transfer, realistic folds, shadows, and natural draping.
