from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from PIL import Image
import numpy as np
import os
import io
import cv2
import base64
import face_recognition
from app.db import save_reference_face, load_all_reference_faces

app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Or use ["http://localhost:3000"] for more security
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

KNOWN_FACES_DIR = "app/known_faces"
os.makedirs(KNOWN_FACES_DIR, exist_ok=True)

@app.post("/upload_reference/")
async def upload_reference(file: UploadFile = File(...)):
    # Automatically get name from filename (without extension)
    name = os.path.splitext(file.filename)[0].lower()  # 'mobin.jpg' -> 'mobin'

    # Check if name already exists
    known_names, _ = load_all_reference_faces()
    if name in [n.lower() for n in known_names]:
        return JSONResponse(
            {"error": f"Reference for '{name}' already exists. Try with a different name."},
            status_code=400
        )

    image_bytes = await file.read()
    image = face_recognition.load_image_file(io.BytesIO(image_bytes))
    encodings = face_recognition.face_encodings(image)

    if not encodings:
        return JSONResponse({"error": "No face found in image"}, status_code=400)

    # Save using name from filename
    save_reference_face(name, image_bytes, encodings[0])
    return {"status": "success", "message": f"Face saved for '{name}'"}

@app.post("/recognize_faces/")
async def recognize_faces_api(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    rgb_image = np.array(image)

    unknown_encodings = face_recognition.face_encodings(rgb_image)
    if not unknown_encodings:
        return {"recognized_faces": [], "message": "No faces found."}

    # Load known faces from DB
    known_names, known_encodings = load_all_reference_faces()
    known_encodings = [np.array(enc) for enc in known_encodings]

    results = []

    for encoding in unknown_encodings:
        matches = face_recognition.compare_faces(known_encodings, encoding, tolerance=0.5)
        name = "Unknown"
        if True in matches:
            idx = matches.index(True)
            name = known_names[idx]
        results.append(name)

    # Convert to BGR before drawing to ensure correct color rendering
    bgr_image = cv2.cvtColor(rgb_image, cv2.COLOR_RGB2BGR)

    # Draw bounding boxes
    locations = face_recognition.face_locations(rgb_image)
    for name, (top, right, bottom, left) in zip(results, locations):
        color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)  # Green if recognized, else Red
        cv2.rectangle(bgr_image, (left, top), (right, bottom), color, 2)
        cv2.putText(bgr_image, name, (left, top - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)

    # Convert to base64 image
    _, buffer = cv2.imencode(".jpg", bgr_image)
    base64_img = base64.b64encode(buffer).decode("utf-8")

    return {
        "recognized_faces": results,
        "image_base64": base64_img
    }