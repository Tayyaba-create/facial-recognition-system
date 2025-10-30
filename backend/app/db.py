import os
from datetime import datetime
from dotenv import load_dotenv
from pymongo import MongoClient          
import gridfs                           

load_dotenv()

# Load environment variables
MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "face_db")

# MongoDB client & GridFS setup
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
fs = gridfs.GridFS(db)                 

# Save reference face to DB
def save_reference_face(name, image_bytes, face_encoding):
    image_id = fs.put(image_bytes, content_type="image/jpeg") 

    record = {
        "name": name,
        "encoding": face_encoding.tolist(),
        "image_id": image_id,
        "created_at": datetime.utcnow()
    }

    db.reference_faces.insert_one(record)

# Load all saved reference faces
def load_all_reference_faces():
    known_encodings = []
    known_names = []
    records = db.reference_faces.find()

    for record in records:
        known_encodings.append(record["encoding"])
        known_names.append(record["name"])

    return known_names, known_encodings


load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "face_db")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
fs = gridfs.GridFS(db)

def save_reference_face(name, image_bytes, face_encoding):
    image_id = fs.put(image_bytes, content_type="image/jpeg")
    record = {
        "name": name,
        "encoding": face_encoding.tolist(),
        "image_id": image_id,
        "created_at": datetime.utcnow()
    }
    db.reference_faces.insert_one(record)

def load_all_reference_faces():
    refs = db.reference_faces.find()
    known_names = []
    known_encodings = []
    for ref in refs:
        known_names.append(ref["name"])
        known_encodings.append(ref["encoding"])
    return known_names, known_encodings
