from fastapi import FastAPI
import time
import requests

# ZAP Proxy Configuration
ZAP_HOST = "http://127.0.0.1"
ZAP_PORT = "8080"
ZAP_BASE = f"{ZAP_HOST}:{ZAP_PORT}"

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "zap proxy rest api is up and running!"}

@app.get("/start-spider/")
def start_spider(target_url: str):
    """ Start the Spider Scan (Crawls the website to discover links) """
    spider_url = f"{ZAP_BASE}/JSON/spider/action/scan/?url={target_url}"
    response = requests.get(spider_url)
    return response.json()

@app.get("/start-active-scan/")
def start_active_scan(target_url: str):
    """ Start the Active Scan (Actively attacks and tests vulnerabilities) """
    active_scan_url = f"{ZAP_BASE}/JSON/ascan/action/scan/?url={target_url}"
    response = requests.get(active_scan_url)
    return response.json()

# @app.get("/start-full-scan/")
# def start_full_scan(target_url: str):
#     """ Start Full Scan (Runs both Spider and Active Scan) """
#     spider_url = f"{ZAP_BASE}/JSON/spider/action/scan/?url={target_url}"
#     requests.get(spider_url)
#     time.sleep(5)  # Allow some time for crawling
#
#     active_scan_url = f"{ZAP_BASE}/JSON/ascan/action/scan/?url={target_url}"
#     response = requests.get(active_scan_url)
#     return {"message": "Full scan started", "target": target_url, "scan_info": response.json()}

@app.get("/start-full-scan/")
def start_full_scan(target_url: str):
    """Start Full Scan (Runs both Spider and Active Scan) with proper verification"""
    # Clear existing alerts
    clear_url = f"{ZAP_BASE}/JSON/core/action/deleteAllAlerts/"
    requests.get(clear_url)

    # Start spider scan
    spider_url = f"{ZAP_BASE}/JSON/spider/action/scan/?url={target_url}"
    spider_response = requests.get(spider_url)
    spider_id = spider_response.json().get('scan')

    # Wait for spider to complete
    while True:
        spider_status = requests.get(f"{ZAP_BASE}/JSON/spider/view/status/?scanId={spider_id}").json()
        if spider_status.get('status') == '100':
            break
        time.sleep(2)

    # Ensure spider found URLs before starting active scan
    urls_url = f"{ZAP_BASE}/JSON/core/view/urls/"
    urls_response = requests.get(urls_url).json()
    discovered_urls = urls_response.get('urls', [])

    # Start active scan with verification
    active_scan_url = f"{ZAP_BASE}/JSON/ascan/action/scan/?url={target_url}&recurse=true&inScopeOnly=&scanPolicyName=&method=&postData=&contextId="
    active_response = requests.get(active_scan_url)
    scan_id = active_response.json().get('scan')

    # Verify active scan started
    verify_url = f"{ZAP_BASE}/JSON/ascan/view/status/?scanId={scan_id}"
    verify_response = requests.get(verify_url).json()

    return {
        "message": "Full scan started",
        "target": target_url,
        "spider_results": {
            "id": spider_id,
            "urls_discovered": len(discovered_urls),
            "discovered_urls": discovered_urls
        },
        "active_scan": {
            "id": scan_id,
            "initial_status": verify_response,
        },
        "monitoring_endpoints": {
            "spider_status": f"/get-spider-status/?scan_id={spider_id}",
            "scan_status": f"/get-scan-status/?scan_id={scan_id}",
            "scan_progress": "/check-active-scan-state/",
            "results": f"/get-alerts/?target_url={target_url}"
        }
    }

@app.get("/check-active-scan-state/")
def check_active_scan_state():
    """Check if active scan is running and get detailed status"""
    # Check if scanner is running
    running_status_url = f"{ZAP_BASE}/JSON/ascan/view/scanProgress/"
    running_response = requests.get(running_status_url)

    # Get all active scans
    scans_url = f"{ZAP_BASE}/JSON/ascan/view/scans/"
    scans_response = requests.get(scans_url)

    return {
        "scanner_progress": running_response.json(),
        "active_scans": scans_response.json()
    }

@app.get("/get-comprehensive-scan-results/")
def get_comprehensive_scan_results(scan_id: int, target_url: str):
    """Get detailed scan results including scan status and categorized alerts"""
    # Get scan status
    scan_status_url = f"{ZAP_BASE}/JSON/ascan/view/status/?scanId={scan_id}"
    status_response = requests.get(scan_status_url).json()

    # Get scan progress details
    progress_url = f"{ZAP_BASE}/JSON/ascan/view/scanProgress/?scanId={scan_id}"
    progress_response = requests.get(progress_url).json()

    # Get alerts
    alerts_url = f"{ZAP_BASE}/JSON/core/view/alerts/"
    alerts_response = requests.get(alerts_url).json()

    # Filter and categorize alerts
    alerts = alerts_response.get("alerts", [])
    target_alerts = [alert for alert in alerts if target_url in alert.get("url", "")]

    # Categorize alerts by source (if possible)
    categorized_alerts = {
        "passive_scan_alerts": [],
        "active_scan_alerts": [],
        "uncategorized": []
    }

    for alert in target_alerts:
        # ZAP typically includes source information in alerts
        source = alert.get("source", "unknown")
        if "Active" in source:
            categorized_alerts["active_scan_alerts"].append(alert)
        elif "Passive" in source:
            categorized_alerts["passive_scan_alerts"].append(alert)
        else:
            categorized_alerts["uncategorized"].append(alert)

    return {
        "scan_status": {
            "completion": status_response.get('status'),
            "state": "Complete" if status_response.get('status') == '100' else "In Progress",
            "detailed_progress": progress_response
        },
        "alerts_summary": {
            "total_alerts": len(target_alerts),
            "active_scan_alerts": len(categorized_alerts["active_scan_alerts"]),
            "passive_scan_alerts": len(categorized_alerts["passive_scan_alerts"]),
            "uncategorized": len(categorized_alerts["uncategorized"])
        },
        "detailed_alerts": categorized_alerts
    }

@app.get("/start-api-scan/")
def start_api_scan(api_url: str):
    """ Start API Scan (Scans API endpoints using OpenAPI/Swagger definition) """
    api_scan_url = f"{ZAP_BASE}/JSON/openapi/action/importUrl/?url={api_url}"
    response = requests.get(api_scan_url)
    return response.json()

# @app.get("/get-alerts/")
# def get_alerts():
#     """ Fetch all security alerts and return JSON results """
#     alerts_url = f"{ZAP_BASE}/JSON/core/view/alerts/"
#     response = requests.get(alerts_url)
#     return response.json()

@app.get("/get-alerts/")
def get_alerts(target_url: str = None):
    """ Fetch all security alerts, optionally filter by target URL """
    alerts_url = f"{ZAP_BASE}/JSON/core/view/alerts/"
    response = requests.get(alerts_url).json()

    if target_url:
        # Filter alerts for the specific target URL
        filtered_alerts = [
            alert for alert in response.get("alerts", []) if target_url in alert.get("url", "")
        ]
        return {"alerts": filtered_alerts}

    return response

@app.get("/clear-alerts/")
def clear_alerts():
    """ Clear all existing alerts before running a new scan """
    clear_url = f"{ZAP_BASE}/JSON/core/action/deleteAllAlerts/"
    response = requests.get(clear_url)
    return {"message": "All alerts cleared", "response": response.json()}

@app.get("/get-scan-status/")
def get_scan_status(scan_id: int):
    """ Check the status of an ongoing scan """
    scan_status_url = f"{ZAP_BASE}/JSON/ascan/view/status/?scanId={scan_id}"
    response = requests.get(scan_status_url)
    return response.json()

@app.get("/get-spider-status/")
def get_spider_status(scan_id: int):
    """ Check the status of an ongoing spider scan """
    spider_status_url = f"{ZAP_BASE}/JSON/spider/view/status/?scanId={scan_id}"
    response = requests.get(spider_status_url)
    return response.json()

@app.get("/get-scanned-urls/")
def get_scanned_urls():
    """ Retrieve all URLs scanned by ZAP """
    urls_url = f"{ZAP_BASE}/JSON/core/view/urls/"
    response = requests.get(urls_url)
    return response.json()


