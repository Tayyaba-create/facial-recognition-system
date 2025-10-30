# Facial Recognition System

This repository contains a facial recognition backend (FastAPI + face_recognition) and a Next.js admin UI. The backend provides endpoints to upload reference faces and to recognize faces in uploaded images. The frontend is a Next.js admin dashboard that can be adapted to call the backend APIs.

## Contents

- `backend/` — Python FastAPI backend

  - `app/main.py` — FastAPI app and routes
  - `app/face_utils.py` — face encoding and recognition helpers
  - `app/db.py` — MongoDB + GridFS storage helpers
  - `requirements.txt` — Python dependencies
  - `app/known_faces/` — (auto-created) folder used by some utilities

- `tracker-ui-main/` — Next.js frontend (React + Tailwind)
  - `package.json` — frontend scripts & dependencies
  - UI components and pages under `src/`.

## Tech stack

- Backend: Python, FastAPI, face_recognition, OpenCV, Pillow, NumPy, pymongo, GridFS
- Frontend: Next.js (React + TypeScript), TailwindCSS
- Database: MongoDB (used via `pymongo`), GridFS for image storage

## Prerequisites

- Python 3.8+ (recommended)
- Node.js (v16+ recommended) and npm or yarn for the frontend
- MongoDB instance (local or remote) and the connection URI

## Backend — setup & run (PowerShell)

1. Open a PowerShell prompt and create/activate a virtual environment:

```powershell
cd .\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Configure environment variables. Create a `.env` file in `backend/` with these values (example):

```
MONGO_URI=mongodb://localhost:27017
DB_NAME=face_db
```

4. Run the backend (from `backend/`):

```powershell
# from backend folder
uvicorn app.main:app --reload --port 8000
```

This starts the FastAPI server at http://127.0.0.1:8000. You can open the interactive API docs at http://127.0.0.1:8000/docs

## Backend: important endpoints

- POST `/upload_reference/` — upload a reference image (multipart file). The backend extracts the filename (without extension) as the reference name and stores encoding and image into MongoDB/GridFS.
- POST `/recognize_faces/` — upload an image (multipart file) to recognize faces. Returns JSON with `recognized_faces` (list of matched names, or `Unknown`) and `image_base64` — the image with bounding boxes encoded as base64 JPEG.

Example cURL (PowerShell):

```powershell
# Upload reference face
curl -X POST "http://127.0.0.1:8000/upload_reference/" -F "file=@C:\path\to\person.jpg"

# Recognize faces
curl -X POST "http://127.0.0.1:8000/recognize_faces/" -F "file=@C:\path\to\group.jpg"
```

If you get a JSON response with `image_base64`, you can save the image in PowerShell like this:

```powershell
# Save base64 image returned as $b64 (string) into file
[System.IO.File]::WriteAllBytes('out.jpg', [System.Convert]::FromBase64String($b64))
```

(Replace `$b64` with the actual base64 string or parse it from the JSON response.)

## Frontend — setup & run (PowerShell)

1. Install dependencies and start dev server:

```powershell
cd ..\tracker-ui-main
npm install
npm run dev
```

2. Visit `http://localhost:3000` to view the UI. The provided frontend is a dashboard template—adapt it to call the backend endpoints above (you may need to wire upload forms / dropzones to POST images to the backend).

## Environment & deployment notes

- Ensure the backend's CORS settings allow the frontend origin (the backend currently sets allow_origins to `[*]` in `app/main.py` — consider tightening this for production).
- For production, set `MONGO_URI` to a secure MongoDB instance and use a proper process manager (Gunicorn + Uvicorn workers or containerized deployment).
- The `face_recognition` package depends on dlib and may require native build tools; on Windows, consider using a prebuilt wheel or running the backend in WSL/Ubuntu or a Linux container for easier setup.

## Screenshots — how it looks

Below are two screenshots that demonstrate the app flow: uploading a reference face and uploading images for detection with results (recognized names and bounding boxes). To make these render inline, place the two provided screenshot files into `docs/images/` with the filenames shown below.

![Upload reference and results](docs/images/preview-1.png)
<img width="1902" height="905" alt="Screenshot 2025-10-31 022617" src="https://github.com/user-attachments/assets/5ea5d8f7-ebe1-44c7-ad08-a6fdc8a27c89" />


![Batch upload and detected faces](docs/images/preview-2.png)
<img width="1898" height="912" alt="Screenshot 2025-10-31 023238" src="https://github.com/user-attachments/assets/39bfef32-44e0-4ec9-8a48-38644daa0601" />

_Upload multiple images and detected/annotated faces with names._

If the images do not display, copy the screenshot files you attached into the `docs/images/` folder with these filenames:

- `preview-1.png`
- `preview-2.png`

Note: I could not write binary image attachments automatically from this chat; after you copy the images into `docs/images/` the pictures will appear above.

## Data & storage

Reference faces are stored in MongoDB under the `reference_faces` collection; images are stored in GridFS. The DB record stores:

- `name` — reference name (taken from uploaded filename by default)
- `encoding` — list of floats (face encoding)
- `image_id` — GridFS file id
- `created_at` — timestamp

There are helper functions in `app/db.py` and `app/face_utils.py` to save/load and match encodings.

## Quick troubleshooting

- "No face found in image": Try a clearer frontal photo. The system expects at least one face per reference.
- `face_recognition` installation errors on Windows: use WSL or a Linux container, or follow platform-specific instructions to install dlib first.
- Mongo connection errors: verify `MONGO_URI` and that MongoDB is reachable.

## Contributing

If you'd like changes, open issues or PRs. If you adapt the frontend to include UI for uploading and viewing recognition results, consider adding a brief example page and documentation.


---
