import HeaderBar from "../components/HeaderBar.tsx";
import { Menu, notification, Select, SelectProps, Dropdown, Button, message } from "antd";
import { MenuItems } from "../constants/menuItems.tsx";
import { useEffect, useState, useRef } from "react";
import useSemgrepStore from "../store/useSemgrepStore.ts";
import { ExportOutlined, DownOutlined, UploadOutlined } from '@ant-design/icons';
import html2pdf from 'html2pdf.js';
import InfoTitle from "../components/InfoTitle.tsx";
import { CodeAnalysisInfo } from "../constants/infoContent.tsx";

const SemgrepPage = () => {
    // Get functions and state from the store
    const {
        scanZipFile,
        clearResults,
        scanResults,
        loading,
        error,
        configOptions
    } = useSemgrepStore();

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // State for form inputs
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [config, setConfig] = useState<string>('auto');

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

    // Filter function for the select dropdown
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    // Reference to the file input element
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Handle file upload
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const file = files[0];
            // Check if the file is a ZIP file
            if (file.type !== 'application/zip' && !file.name.endsWith('.zip')) {
                message.error(`${file.name} is not a ZIP file`);
                // Reset the file input
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                setSelectedFile(null);
                return;
            }

            message.success(`${file.name} selected successfully`);
            setSelectedFile(file);
        } else {
            setSelectedFile(null);
        }
    };

    // Run the scan
    const handleRunScan = async () => {
        if (!selectedFile) {
            api.error({
                message: 'Missing File',
                description: 'Please upload a ZIP file to scan.',
                duration: 4,
            });
            return;
        }

        const success = await scanZipFile(selectedFile, config);

        if (success) {
            api.success({
                message: 'Scan Completed',
                description: 'The code analysis has been completed successfully.',
                duration: 4,
            });
        }
    };

    // Clear form and results
    const handleClear = () => {
        setSelectedFile(null);
        setConfig('auto');
        clearResults();

        // Reset the file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Format scan results for display
    const formatResults = () => {
        if (!scanResults?.output) return 'No scan results available.';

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
            <title>Semgrep Scan Results</title>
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
            <h1>Semgrep Code Analysis Results</h1>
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
            a.download = 'semgrep-scan-results.html';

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
                filename: 'semgrep-scan-results.pdf',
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
            }).catch((error: string | null) => {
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
                        title="Code Analysis" 
                        infoContent={CodeAnalysisInfo}
                        className="framework-title"
                    />

                    <div className="framework-controls">
                        <Select
                            showSearch
                            style={{ width: '25%', height: '40px' }}
                            placeholder="Semgrep Configuration"
                            onChange={(value) => setConfig(value)}
                            options={configOptions.map(option => ({ value: option, label: option }))}
                            filterOption={filterOption}
                            value={config || undefined}
                        />
                        <button className="add-button" onClick={handleClear}>Clear</button>
                    </div>

                    <div style={{ marginTop: '20px', marginBottom: '20px' }}>
                        <div className="file-upload-container"
                             style={{
                                 border: '2px dashed #d9d9d9',
                                 borderRadius: '8px',
                                 padding: '20px',
                                 textAlign: 'center',
                                 backgroundColor: '#fafafa',
                                 cursor: 'pointer'
                             }}
                             onClick={() => fileInputRef.current?.click()}>
                            <div style={{ fontSize: '48px', color: '#40a9ff', marginBottom: '16px' }}>
                                <UploadOutlined />
                            </div>
                            <p style={{ fontSize: '16px', fontWeight: 'bold' }}>
                                Click to select a ZIP file
                            </p>
                            <p style={{ fontSize: '14px', color: '#888' }}>
                                Upload a ZIP file containing source code to scan with Semgrep
                            </p>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".zip"
                                style={{ display: 'none' }}
                            />
                            {selectedFile && (
                                <p style={{ marginTop: '10px', color: 'green' }}>
                                    Selected file: {selectedFile.name}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="framework-controls">
                        <button
                            className="add-button"
                            onClick={handleRunScan}
                            disabled={loading || !selectedFile}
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

export default SemgrepPage;
