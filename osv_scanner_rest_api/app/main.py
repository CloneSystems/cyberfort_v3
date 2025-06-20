import os

from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import tempfile
import shutil
import zipfile
import uuid
from pathlib import Path
from typing import List
from app.utilities import Utilities

# Initialize FastAPI app
app = FastAPI()

# Add CORS middleware with explicit configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://127.0.0.1:5173","http://0.0.0.0:5173"],  # Your React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

@app.get("/")
async def root():
    return {"message": "osv scanner rest api is up and running!"}

@app.post("/scan/zip")
async def scan_zip(file: UploadFile = File(...)):
    """
    Upload a ZIP file, extract it to a temporary directory, scan it, and return the results.
    The temporary folder is deleted after scanning to prevent storage issues.
    """
    if not file.filename.endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only ZIP files are allowed.")

    # Create a unique temp directory to avoid race conditions
    unique_id = str(uuid.uuid4())
    temp_dir = os.path.join("/tmp/osv_scan_files", unique_id)
    os.makedirs(temp_dir, exist_ok=True)

    try:
        # Unzip the uploaded file into the temporary directory
        Utilities.unzip_file(file, temp_dir)

        # Run OSV-Scanner on the extracted folder
        command = ["osv-scanner", "scan", "--recursive","--format", "json", "--no-ignore", str(temp_dir)]
        scan_results = Utilities.run_osv_scanner(command)

        return scan_results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing ZIP file: {str(e)}")
    finally:
        # Cleanup: Remove the temporary folder
        # Clean up the temporary directory and all its contents
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir, ignore_errors=True)