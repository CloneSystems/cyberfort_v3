from fastapi import HTTPException, UploadFile
from io import BytesIO
import json
import subprocess
import zipfile


class Utilities:
    # Function to run Semgrep scan and return JSON output
    @staticmethod
    def run_semgrep_scan(path: str, config: str) -> dict:
        try:
            # Run semgrep using subprocess and capture the output
            result = subprocess.run(
                ["semgrep", "scan", "--config", config, path, "--json"],
                capture_output=True,
                text=True,
                check=True
            )
            # Parse the output (Semgrep returns JSON formatted data)
            return json.loads(result.stdout)
        except subprocess.CalledProcessError as e:
            raise HTTPException(status_code=500, detail=f"Semgrep scan failed: {e.stderr}")
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    # Function to unzip the uploaded ZIP file to a temporary directory
    @staticmethod
    def unzip_file(zip_file: UploadFile, temp_dir: str):
        with zipfile.ZipFile(BytesIO(zip_file.file.read()), 'r') as zip_ref:
            zip_ref.extractall(temp_dir)