import os, shutil, uuid
import json
import requests
from fastapi import FastAPI, HTTPException, UploadFile, File
from app.utilities import Utilities
from fastapi.middleware.cors import CORSMiddleware


# FastAPI instance
app = FastAPI()

# Add CORS middleware with explicit configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://127.0.0.1:5173","http://0.0.0.0:5173","http://213.207.153.217:5173"],  # React dev server and production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)


async def process_with_llm(raw_scan_results: dict):
    """
    Process scan results through Ollama LLM API for human-readable analysis.
    """
    try:
        prompt = f"analyse the below semgrep scan results and return a human readable report. The scan results data are: {json.dumps(raw_scan_results)}"

        llm_response = requests.post(
            "http://llm:11434/api/generate",
            json={
                "model": "mistral:7b",
                "prompt": prompt,
                "stream": False
            },
            headers={"Content-Type": "application/json"},
            timeout=300  # 5 minute timeout for LLM processing
        )

        if llm_response.status_code == 200:
            llm_data = llm_response.json()
            return {
                "output": llm_data.get("response", "No response from LLM"),
                "raw_output": raw_scan_results  # Keep raw data as backup
            }
        else:
            # If LLM fails, return raw results with error info
            return {
                "output": "Failed to process scan results with LLM. Showing raw data instead.",
                "raw_output": raw_scan_results,
                "llm_error": f"LLM API returned {llm_response.status_code}"
            }
    except Exception as e:
        # If LLM fails, return raw results with error info
        return {
            "output": "Failed to process scan results with LLM. Showing raw data instead.",
            "raw_output": raw_scan_results,
            "llm_error": str(e)
        }

@app.get("/", response_model=dict)
async def check_health():
    """
    Endpoint to check the service's health status.
    Returns a JSON response confirming the API is running.
    """
    return {"message": "semgrep rest api is up and running!"}

@app.post("/scan-zip", response_model=dict)
async def scan_zip(file: UploadFile = File(...), config: str = "auto"):
    """
    Endpoint to upload a ZIP file containing source code, unzip it,
    and run Semgrep scan on the extracted files.
    - `file`: The ZIP file containing source code files.
    - `config`: The rules or configuration to use for scanning (default: "auto").
    Returns the Semgrep results in JSON format.
    """
    # Create a unique temporary directory for this request
    unique_id = str(uuid.uuid4())
    temp_dir = os.path.join("/tmp/semgrep_files", unique_id)
    os.makedirs(temp_dir, exist_ok=True)

    try:
        # Unzip the uploaded file into the temporary directory
        Utilities.unzip_file(file, temp_dir)

        # Run Semgrep scan on the extracted files
        results = Utilities.run_semgrep_scan(temp_dir, config)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process ZIP file: {str(e)}")
    finally:
        # Clean up the temporary directory and all its contents
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir)

    return results


@app.post("/scan-zip/llm", response_model=dict)
async def scan_zip_with_llm(file: UploadFile = File(...), config: str = "auto"):
    """
    Endpoint to upload a ZIP file containing source code, unzip it,
    run Semgrep scan on the extracted files, and process results with LLM.
    - `file`: The ZIP file containing source code files.
    - `config`: The rules or configuration to use for scanning (default: "auto").
    Returns the LLM-processed Semgrep results.
    """
    # Create a unique temporary directory for this request
    unique_id = str(uuid.uuid4())
    temp_dir = os.path.join("/tmp/semgrep_files", unique_id)
    os.makedirs(temp_dir, exist_ok=True)

    try:
        # Unzip the uploaded file into the temporary directory
        Utilities.unzip_file(file, temp_dir)

        # Run Semgrep scan on the extracted files
        raw_results = Utilities.run_semgrep_scan(temp_dir, config)

        # Process results with LLM
        processed_results = await process_with_llm(raw_results)

        return processed_results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process ZIP file: {str(e)}")
    finally:
        # Clean up the temporary directory and all its contents
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir)
