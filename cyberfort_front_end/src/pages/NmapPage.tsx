import HeaderBar from "../components/HeaderBar.tsx";
import { Menu, notification, Select, SelectProps, Dropdown, Button } from "antd";
import { MenuItems } from "../constants/menuItems.tsx";
import { useEffect, useState } from "react";
import useNmapStore from "../store/useNmapStore.ts";
import { ExportOutlined, DownOutlined } from '@ant-design/icons';
import html2pdf from 'html2pdf.js';
import InfoTitle from "../components/InfoTitle.tsx";
import { NetworkScannerInfo } from "../constants/infoContent.tsx";

const NmapPage = () => {
    // Get functions and state from the store
    const {
        basicScan,
        portScan,
        allPortsScan,
        aggressiveScan,
        osScan,
        networkScan,
        stealthScan,
        noPingScan,
        fastScan,
        clearResults,
        scanResults,
        loading,
        error
    } = useNmapStore();

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // State for form inputs
    const [target, setTarget] = useState<string>('');
    const [ports, setPorts] = useState<string>('');
    const [scanType, setScanType] = useState<string>('basic');

    // Toggle ports field visibility based on scan type
    const showPortsField = scanType === 'ports';

    // Display error notifications when they occur
    useEffect(() => {
        if (error) {
            api.error({
                message: 'Scan Failed',
                description: error,
                duration: 4,
            });
        }
    }, [error, api]);

    // Options for the scan type dropdown
    const scanOptions = [
        { value: 'basic', label: 'Basic Scan' },
        { value: 'ports', label: 'Specific Port Scan' },
        { value: 'all_ports', label: 'All Ports Scan' },
        { value: 'aggressive', label: 'Aggressive Scan' },
        { value: 'os', label: 'OS Detection' },
        { value: 'network', label: 'Network Scan' },
        { value: 'stealth', label: 'Stealth Scan' },
        { value: 'no_ping', label: 'No Ping Scan' },
        { value: 'fast', label: 'Fast Scan' }
    ];

    // Filter function for the select dropdown
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    // Handle scan type change
    const handleScanTypeChange = (value: string) => {
        setScanType(value);
        if (value !== 'ports') {
            setPorts('');
        }
    };

    // Run the selected scan
    const handleRunScan = async () => {
        if (!target || target.trim() === '') {
            api.error({
                message: 'Missing Target',
                description: 'Please enter a target IP, domain, or network.',
                duration: 4,
            });
            return;
        }

        if (scanType === 'ports' && (!ports || ports.trim() === '')) {
            api.error({
                message: 'Missing Ports',
                description: 'Please specify ports for the port scan.',
                duration: 4,
            });
            return;
        }

        let success = false;

        switch (scanType) {
            case 'basic':
                success = await basicScan(target);
                break;
            case 'ports':
                success = await portScan(target, ports);
                break;
            case 'all_ports':
                success = await allPortsScan(target);
                break;
            case 'aggressive':
                success = await aggressiveScan(target);
                break;
            case 'os':
                success = await osScan(target);
                break;
            case 'network':
                success = await networkScan(target);
                break;
            case 'stealth':
                success = await stealthScan(target);
                break;
            case 'no_ping':
                success = await noPingScan(target);
                break;
            case 'fast':
                success = await fastScan(target);
                break;
            default:
                api.error({
                    message: 'Invalid Scan Type',
                    description: 'Please select a valid scan type.',
                    duration: 4,
                });
                return;
        }

        if (success) {
            api.success({
                message: 'Scan Completed',
                description: 'The scan has been completed successfully.',
                duration: 4,
            });
        }
    };

    // Clear form and results
    const handleClear = () => {
        setTarget('');
        setPorts('');
        setScanType('basic');
        clearResults();
    };

    // Format scan results for display
    const formatResults = () => {
        if (!scanResults) return 'No scan results available.';

        if (!scanResults.success) {
            return `Error: ${scanResults.error || 'Unknown error occurred'}`;
        }

        // Return the text as-is to preserve line breaks without Markdown rendering
        return scanResults.output;
    };

    // Handle export of scan results to HTML or PDF
    const handleExport = (format: 'html' | 'pdf') => {
        if (!scanResults || !scanResults.output) {
            api.error({
                message: 'Export Failed',
                description: 'No scan results available to export.',
                duration: 4,
            });
            return;
        }

        // Create HTML content
        const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Nmap Scan Results</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    margin: 20px;
                }
                h1 {
                    color: #5b9bd5;
                }
                .results {
                    background: #f8f8f8;
                    padding: 15px;
                    border-radius: 8px;
                    white-space: pre-line;
                    word-wrap: break-word;
                    font-family: monospace;
                }
            </style>
        </head>
        <body>
            <h1>Nmap Scan Results</h1>
            <div class="results">
                ${scanResults.output}
            </div>
        </body>
        </html>
        `;

        if (format === 'html') {
            // Create a Blob with the HTML content
            const blob = new Blob([htmlContent], { type: 'text/html' });

            // Create a URL for the Blob
            const url = URL.createObjectURL(blob);

            // Create a temporary anchor element to trigger the download
            const a = document.createElement('a');
            a.href = url;
            a.download = 'nmap-scan-results.html';

            // Append to the document, click to download, and remove
            document.body.appendChild(a);
            a.click();

            // Clean up
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 100);

            api.success({
                message: 'Export Successful',
                description: 'Scan results have been exported to HTML.',
                duration: 4,
            });
        } else if (format === 'pdf') {
            // Create a temporary div to render the HTML content
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = htmlContent;
            document.body.appendChild(tempDiv);

            // Configure html2pdf options
            const options = {
                margin: 10,
                filename: 'nmap-scan-results.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            // Generate PDF
            html2pdf().from(tempDiv).set(options).save().then(() => {
                // Remove the temporary div
                document.body.removeChild(tempDiv);

                api.success({
                    message: 'Export Successful',
                    description: 'Scan results have been exported to PDF.',
                    duration: 4,
                });
            }).catch(error => {
                console.error('PDF generation error:', error);
                document.body.removeChild(tempDiv);

                api.error({
                    message: 'Export Failed',
                    description: 'Failed to generate PDF. Please try HTML format instead.',
                    duration: 4,
                });
            });
        }
    };

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'} style={{ maxWidth: '1000px' }}>
                    <InfoTitle 
                        title="Network Scanner" 
                        infoContent={NetworkScannerInfo}
                        className="framework-title"
                    />

                    <div className="framework-controls">
                        <Select
                            showSearch
                            style={{ width: '25%', height: '40px' }}
                            placeholder="Scan Type"
                            onChange={handleScanTypeChange}
                            options={scanOptions}
                            filterOption={filterOption}
                            value={scanType || undefined}
                        />
                        <button className="add-button" onClick={handleClear}>Clear</button>
                    </div>

                    <div className="framework-controls">
                        <input
                            type="text"
                            className="framework-input"
                            placeholder="Target IP/Domain/Network"
                            value={target}
                            onChange={(e) => setTarget(e.target.value)}
                        />

                        {showPortsField && (
                            <input
                                type="text"
                                className="framework-input"
                                placeholder="Ports (e.g., 22,80,443)"
                                value={ports}
                                onChange={(e) => setPorts(e.target.value)}
                            />
                        )}

                        <button
                            className="add-button"
                            onClick={handleRunScan}
                            disabled={loading}
                        >
                            {loading ? 'Running Scan...' : 'Run Scan'}
                        </button>
                    </div>

                    <div className="scan-results-wrapper">
                        <div className="scan-results-header">
                            <h3 className="framework-title" style={{ margin: 0 }}>Scan Results</h3>
                            <Dropdown
                                menu={{
                                    items: [
                                        {
                                            key: 'html',
                                            label: 'Export as HTML',
                                            onClick: () => handleExport('html')
                                        },
                                        {
                                            key: 'pdf',
                                            label: 'Export as PDF',
                                            onClick: () => handleExport('pdf')
                                        }
                                    ]
                                }}
                                disabled={!scanResults || !scanResults.output}
                            >
                                <button
                                    className="export-button"
                                    disabled={!scanResults || !scanResults.output}
                                    title="Export results"
                                >
                                    <ExportOutlined /> Export <DownOutlined />
                                </button>
                            </Dropdown>
                        </div>
                        <div className="scan-results-container">
                            {formatResults()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NmapPage;
