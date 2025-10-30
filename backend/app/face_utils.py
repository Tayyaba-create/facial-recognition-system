import face_recognition
import os
import numpy as np

KNOWN_FACES_DIR = "app/known_faces"

def load_known_faces():
    known_encodings = []
    known_names = []

    for filename in os.listdir(KNOWN_FACES_DIR):
        filepath = os.path.join(KNOWN_FACES_DIR, filename)
        if os.path.isfile(filepath):
            image = face_recognition.load_image_file(filepath)
            encodings = face_recognition.face_encodings(image)
            if encodings:
                known_encodings.append(encodings[0])
                known_names.append(os.path.splitext(filename)[0])
    return known_encodings, known_names

def recognize_faces(image_np, known_encodings, known_names):
    locations = face_recognition.face_locations(image_np)
    encodings = face_recognition.face_encodings(image_np, locations)

    results = []
    for encoding, location in zip(encodings, locations):
        matches = face_recognition.compare_faces(known_encodings, encoding, tolerance=0.5)
        name = "Unknown"
        if True in matches:
            match_index = matches.index(True)
            name = known_names[match_index]
        results.append((name, location))
    return results
def save_reference_face(name, image_bytes):
    image = face_recognition.load_image_file(io.BytesIO(image_bytes))
    encodings = face_recognition.face_encodings(image)

    if not encodings:
        raise ValueError("No face found.")

    face_encoding = encodings[0]

    # Save to GridFS
    image_id = fs.put(image_bytes, content_type="image/jpeg")

    # Save encoding to DB
    db.reference_faces.insert_one({
        "name": name,
        "encoding": face_encoding.tolist(),
        "image_id": image_id,
        "created_at": datetime.utcnow()
    })
def match_faces_in_image(image_bytes):
    unknown_image = face_recognition.load_image_file(io.BytesIO(image_bytes))
    unknown_encodings = face_recognition.face_encodings(unknown_image)

    if not unknown_encodings:
        return []

    all_refs = list(db.reference_faces.find())
    known_encodings = [np.array(r["encoding"]) for r in all_refs]
    known_names = [r["name"] for r in all_refs]

    results = []
    for unknown_encoding in unknown_encodings:
        matches = face_recognition.compare_faces(known_encodings, unknown_encoding, tolerance=0.5)
        name = "Unknown"
        if True in matches:
            idx = matches.index(True)
            name = known_names[idx]
        results.append(name)
    
    return results
