from fastapi import FastAPI, HTTPException
import subprocess
import json
import xmltodict
import requests
import os
from fastapi.middleware.cors import CORSMiddleware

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


def run_nmap(command: list):
    """
    Executes an Nmap command, captures XML output, and converts it to JSON.
    """
    try:
        result = subprocess.run(command, capture_output=True, text=True, check=True)
        xml_output = result.stdout
        json_output = json.loads(json.dumps(xmltodict.parse(xml_output)))
        return {"success": True, "output": json_output}
    except subprocess.CalledProcessError as e:
        return {"success": False, "error": e.stderr}


async def process_with_llm(raw_scan_results: dict):
    """
    Process scan results through Ollama LLM API for human-readable analysis.
    """
    try:
        prompt = f"analyse the below nmap scan results and return a human readable report. The scan results data are: {json.dumps(raw_scan_results)}"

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
                "success": raw_scan_results.get("success", True),
                "output": llm_data.get("response", "No response from LLM"),
                "raw_output": raw_scan_results.get("output")  # Keep raw data as backup
            }
        else:
            # If LLM fails, return raw results with error info
            error_text = llm_response.text if llm_response else "No response"
            print(f"LLM API Error: Status {llm_response.status_code}, Response: {error_text}")
            return {
                "success": raw_scan_results.get("success", True),
                "output": "Failed to process scan results with LLM. Showing raw data instead.",
                "raw_output": raw_scan_results.get("output"),
                "llm_error": f"LLM API returned {llm_response.status_code}: {error_text}"
            }
    except Exception as e:
        # If LLM fails, return raw results with error info
        print(f"LLM Processing Exception: {str(e)}")
        return {
            "success": raw_scan_results.get("success", True),
            "output": "Failed to process scan results with LLM. Showing raw data instead.",
            "raw_output": raw_scan_results.get("output"),
            "llm_error": str(e)
        }


@app.get("/")
async def root():
    return {"message": "nmap rest api is up and running!"}

@app.get("/test-llm")
async def test_llm():
    """Test LLM connection and response"""
    try:
        test_data = {"test": "simple test"}
        llm_response = requests.post(
            "http://llm:11434/api/generate",
            json={
                "model": "mistral:7b",
                "prompt": "Say hello in 5 words or less.",
                "stream": False
            },
            headers={"Content-Type": "application/json"},
            timeout=30
        )

        return {
            "llm_accessible": True,
            "status_code": llm_response.status_code,
            "response": llm_response.json() if llm_response.status_code == 200 else llm_response.text
        }
    except Exception as e:
        return {
            "llm_accessible": False,
            "error": str(e)
        }

@app.get("/scan/basic")
def basic_scan(target: str):
    """Performs a basic Nmap scan."""
    return run_nmap(["nmap", "-oX", "-", target])

@app.get("/scan/ports")
def port_scan(target: str, ports: str):
    """Scans specific ports on a target."""
    return run_nmap(["nmap", "-p", ports, "-oX", "-", target])

@app.get("/scan/all_ports")
def all_ports_scan(target: str):
    """Scans all 65,535 ports on a target."""
    return run_nmap(["nmap", "-p-", "-oX", "-", target])

@app.get("/scan/aggressive")
def aggressive_scan(target: str):
    """Performs an aggressive Nmap scan (-A)."""
    return run_nmap(["nmap", "-A", "-oX", "-", target])

@app.get("/scan/os")
def os_scan(target: str):
    """Attempts to detect the operating system of the target."""
    return run_nmap(["nmap", "-O", "-oX", "-", target])

@app.get("/scan/network")
def network_scan(network: str):
    """Scans an entire network range."""
    return run_nmap(["nmap", "-sn", "-oX", "-", network])

@app.get("/scan/stealth")
def stealth_scan(target: str):
    """Performs a stealth SYN scan (-sS)."""
    return run_nmap(["nmap", "-sS", "-oX", "-", target])

@app.get("/scan/no_ping")
def no_ping_scan(target: str):
    """Scans a target without sending a ping request."""
    return run_nmap(["nmap", "-Pn", "-oX", "-", target])

@app.get("/scan/fast")
def fast_scan(target: str):
    """Performs a quick Nmap scan (-F)."""
    return run_nmap(["nmap", "-F", "-oX", "-", target])


# LLM-enhanced endpoints
@app.get("/scan/basic/llm")
async def basic_scan_with_llm(target: str):
    """Performs a basic Nmap scan with LLM analysis."""
    raw_results = run_nmap(["nmap", "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/ports/llm")
async def port_scan_with_llm(target: str, ports: str):
    """Scans specific ports on a target with LLM analysis."""
    raw_results = run_nmap(["nmap", "-p", ports, "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/all_ports/llm")
async def all_ports_scan_with_llm(target: str):
    """Scans all 65,535 ports on a target with LLM analysis."""
    raw_results = run_nmap(["nmap", "-p-", "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/aggressive/llm")
async def aggressive_scan_with_llm(target: str):
    """Performs an aggressive Nmap scan (-A) with LLM analysis."""
    raw_results = run_nmap(["nmap", "-A", "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/os/llm")
async def os_scan_with_llm(target: str):
    """Attempts to detect the operating system of the target with LLM analysis."""
    raw_results = run_nmap(["nmap", "-O", "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/network/llm")
async def network_scan_with_llm(network: str):
    """Scans an entire network range with LLM analysis."""
    raw_results = run_nmap(["nmap", "-sn", "-oX", "-", network])
    return await process_with_llm(raw_results)

@app.get("/scan/stealth/llm")
async def stealth_scan_with_llm(target: str):
    """Performs a stealth SYN scan (-sS) with LLM analysis."""
    raw_results = run_nmap(["nmap", "-sS", "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/no_ping/llm")
async def no_ping_scan_with_llm(target: str):
    """Scans a target without sending a ping request with LLM analysis."""
    raw_results = run_nmap(["nmap", "-Pn", "-oX", "-", target])
    return await process_with_llm(raw_results)

@app.get("/scan/fast/llm")
async def fast_scan_with_llm(target: str):
    """Performs a quick Nmap scan (-F) with LLM analysis."""
    raw_results = run_nmap(["nmap", "-F", "-oX", "-", target])
    return await process_with_llm(raw_results)

