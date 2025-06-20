import { Menu, notification, Select, SelectProps, Progress, Table, Tag, Tooltip, Card, Collapse, List, Divider, Button, Modal, Input, Space } from "antd";
import HeaderBar from "../components/HeaderBar.tsx";
import { MenuItems } from "../constants/menuItems.tsx";
import { useEffect, useState } from "react";
import useZapStore from "../store/useZapStore.ts";
import { ZapGridColumns, prepareZapTableData, onZapTableChange } from "../constants/ZapGridColumns.tsx";
import { ExclamationCircleOutlined } from '@ant-design/icons';

const { Panel } = Collapse;

const ZapPage = () => {
    // Get functions and state from the store
    const {
        targetUrl,
        scanType,
        scanStatus,
        activeScanState,
        alerts,
        loading,
        polling,
        error,
        allScans,
        setTargetUrl,
        setScanType,
        startSpiderScan,
        startActiveScan,
        startFullScan,
        startApiScan,
        clearResults,
        clearAlerts,
        stopActiveScan,
        stopSpiderScan,
        stopAllScans,
        listAllScans,
        emergencyStop
    } = useZapStore();

    // State for scan control modals
    const [stopActiveScanModalVisible, setStopActiveScanModalVisible] = useState(false);
    const [stopSpiderScanModalVisible, setStopSpiderScanModalVisible] = useState(false);
    const [stopAllScansModalVisible, setStopAllScansModalVisible] = useState(false);
    const [emergencyStopModalVisible, setEmergencyStopModalVisible] = useState(false);
    const [listAllScansModalVisible, setListAllScansModalVisible] = useState(false);

    // State for scan IDs
    const [activeScanId, setActiveScanId] = useState<string>('');
    const [spiderScanId, setSpiderScanId] = useState<string>('');

    // State for scan control responses
    const [scanControlResponse, setScanControlResponse] = useState<any>(null);

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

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
        { value: 'spider', label: 'Spider Scan (Crawl Only)' },
        { value: 'active', label: 'Active Scan (Attack Only)' },
        { value: 'full', label: 'Full Scan (Crawl & Attack)' },
        { value: 'api', label: 'API Scan' }
    ];

    // Filter function for the select dropdown
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    // Handle scan type change
    const handleScanTypeChange = (value: string) => {
        setScanType(value);
    };

    // Run the selected scan
    const handleRunScan = async () => {
        if (!targetUrl || targetUrl.trim() === '') {
            api.error({
                message: 'Missing Target',
                description: 'Please enter a target URL.',
                duration: 4,
            });
            return;
        }

        let success = false;

        switch (scanType) {
            case 'spider':
                success = await startSpiderScan();
                break;
            case 'active':
                success = await startActiveScan();
                break;
            case 'full':
                success = await startFullScan();
                break;
            case 'api':
                success = await startApiScan();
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
                message: 'Scan Started',
                description: 'The scan has been started successfully.',
                duration: 4,
            });
        }
    };

    // Clear form and results
    const handleClear = async () => {
        setTargetUrl('');
        setScanType('full');
        clearResults();
        await clearAlerts();
    };

    // Handlers for scan control buttons
    const handleStopActiveScan = async () => {
        if (!activeScanId) {
            api.error({
                message: 'Missing Scan ID',
                description: 'Please enter a scan ID.',
                duration: 4,
            });
            return;
        }

        const scanIdNum = parseInt(activeScanId, 10);
        if (isNaN(scanIdNum)) {
            api.error({
                message: 'Invalid Scan ID',
                description: 'Scan ID must be a number.',
                duration: 4,
            });
            return;
        }

        const response = await stopActiveScan(scanIdNum);
        setScanControlResponse(response);
        setStopActiveScanModalVisible(false);

        if (response) {
            api.success({
                message: 'Stop Command Sent',
                description: `Stop command sent for active scan ${activeScanId}.`,
                duration: 4,
            });
        }
    };

    const handleStopSpiderScan = async () => {
        if (!spiderScanId) {
            api.error({
                message: 'Missing Scan ID',
                description: 'Please enter a scan ID.',
                duration: 4,
            });
            return;
        }

        const scanIdNum = parseInt(spiderScanId, 10);
        if (isNaN(scanIdNum)) {
            api.error({
                message: 'Invalid Scan ID',
                description: 'Scan ID must be a number.',
                duration: 4,
            });
            return;
        }

        const response = await stopSpiderScan(scanIdNum);
        setScanControlResponse(response);
        setStopSpiderScanModalVisible(false);

        if (response) {
            api.success({
                message: 'Stop Command Sent',
                description: `Stop command sent for spider scan ${spiderScanId}.`,
                duration: 4,
            });
        }
    };

    const handleStopAllScans = async () => {
        const response = await stopAllScans();
        setScanControlResponse(response);
        setStopAllScansModalVisible(false);

        if (response) {
            api.success({
                message: 'Stop All Scans Command Sent',
                description: 'Stop command sent for all active and spider scans.',
                duration: 4,
            });
        }
    };

    const handleEmergencyStop = async () => {
        const response = await emergencyStop();
        setScanControlResponse(response);
        setEmergencyStopModalVisible(false);

        if (response) {
            api.success({
                message: 'Emergency Stop Executed',
                description: 'All scans stopped and data cleared.',
                duration: 4,
            });
        }
    };

    const handleListAllScans = async () => {
        const response = await listAllScans();
        setScanControlResponse(response);
        setListAllScansModalVisible(true);
    };

    // Prepare table data from alerts
    const tableData = prepareZapTableData(alerts);

    // Get status text based on scan status
    const getStatusText = () => {
        if (!scanStatus) return 'No scan in progress';
        if (scanStatus.isCompleted) return 'Scan completed';
        return `Scan in progress: ${scanStatus.status}%`;
    };

    // Get status color based on scan status
    const getStatusColor = () => {
        if (!scanStatus) return 'gray';
        if (scanStatus.isCompleted) return 'green';
        return 'blue';
    };

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'} style={{ maxWidth: '1200px' }}>
                    <h1 className="framework-title">Web Application Scanner</h1>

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
                            placeholder="Target URL (e.g., https://example.com)"
                            value={targetUrl}
                            onChange={(e) => setTargetUrl(e.target.value)}
                        />

                        <button
                            className="add-button"
                            onClick={handleRunScan}
                            disabled={loading || polling}
                        >
                            {loading ? 'Starting Scan...' : polling ? 'Scanning...' : 'Run Scan'}
                        </button>
                    </div>

                    {(scanStatus || polling) && (
                        <div className="scan-status-container" style={{ margin: '20px 0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                                <Tag color={getStatusColor()} style={{ marginRight: '10px' }}>
                                    {getStatusText()}
                                </Tag>
                                {polling && !scanStatus?.isCompleted && (
                                    <span style={{ color: 'gray', fontSize: '14px' }}>
                                        Checking status every second...
                                    </span>
                                )}
                            </div>
                            <Progress
                                percent={scanStatus?.status || 0}
                                status={scanStatus?.isCompleted ? "success" : "active"}
                                strokeColor={scanStatus?.isCompleted ? "#52c41a" : "#1890ff"}
                            />
                        </div>
                    )}

                    {/* Scan Control Buttons */}
                    <div className="scan-control-container" style={{ margin: '20px 0' }}>
                        <h3 className="framework-title" style={{ margin: '0 0 10px 0' }}>Scan Control</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            <Button
                                type="primary"
                                onClick={() => setStopActiveScanModalVisible(true)}
                                style={{ backgroundColor: '#1890ff' }}
                            >
                                Stop Active Scan
                            </Button>
                            <Button
                                type="primary"
                                onClick={() => setStopSpiderScanModalVisible(true)}
                                style={{ backgroundColor: '#52c41a' }}
                            >
                                Stop Spider Scan
                            </Button>
                            <Button
                                type="primary"
                                onClick={() => setStopAllScansModalVisible(true)}
                                style={{ backgroundColor: '#faad14' }}
                            >
                                Stop All Scans
                            </Button>
                            <Button
                                type="primary"
                                onClick={handleListAllScans}
                                style={{ backgroundColor: '#722ed1' }}
                            >
                                List All Scans
                            </Button>
                            <Button
                                type="primary"
                                danger
                                onClick={() => setEmergencyStopModalVisible(true)}
                            >
                                Emergency Stop
                            </Button>
                        </div>
                    </div>

                    {/* Active Scan State Details */}
                    {activeScanState && (scanType === 'active' || scanType === 'full') && polling && !scanStatus?.isCompleted && (
                        <div className="active-scan-details" style={{ margin: '20px 0' }}>
                            <Collapse defaultActiveKey={['1', '2']}>
                                {/* Active Scans Overview */}
                                <Panel header="Active Scans Overview" key="1">
                                    <List
                                        grid={{ gutter: 16, column: 3 }}
                                        dataSource={activeScanState.active_scans.scans}
                                        renderItem={(scan) => (
                                            <List.Item>
                                                <Card title={`Scan ID: ${scan.id}`} size="small">
                                                    <p><strong>State:</strong> {scan.state}</p>
                                                    <p><strong>Progress:</strong> {scan.progress}%</p>
                                                    <p><strong>Requests:</strong> {scan.reqCount}</p>
                                                    <p><strong>Alerts:</strong> {scan.alertCount} (New: {scan.newAlertCount})</p>
                                                </Card>
                                            </List.Item>
                                        )}
                                    />
                                </Panel>

                                {/* Scanner Progress Details */}
                                <Panel header="Scanner Progress Details" key="2">
                                    {activeScanState.scanner_progress.scanProgress && activeScanState.scanner_progress.scanProgress.length > 1 && (
                                        <div>
                                            <h4>Target: {activeScanState.scanner_progress.scanProgress[0]}</h4>
                                            <Divider style={{ margin: '12px 0' }} />

                                            <List
                                                dataSource={activeScanState.scanner_progress.scanProgress[1].HostProcess}
                                                renderItem={(hostProcess) => {
                                                    if (!hostProcess.Plugin || hostProcess.Plugin.length < 7) return null;

                                                    const pluginName = hostProcess.Plugin[0];
                                                    const pluginId = hostProcess.Plugin[1];
                                                    const pluginQuality = hostProcess.Plugin[2];
                                                    const pluginStatus = hostProcess.Plugin[3];
                                                    const pluginTimeInMs = hostProcess.Plugin[4];
                                                    const pluginReqCount = hostProcess.Plugin[5];
                                                    const pluginAlertCount = hostProcess.Plugin[6];

                                                    // Determine status color
                                                    let statusColor = 'blue';
                                                    if (pluginStatus === 'Pending') statusColor = 'default';
                                                    else if (pluginStatus.includes('%')) {
                                                        const percent = parseInt(pluginStatus, 10);
                                                        if (percent < 30) statusColor = 'orange';
                                                        else if (percent < 70) statusColor = 'blue';
                                                        else statusColor = 'green';
                                                    }

                                                    return (
                                                        <List.Item>
                                                            <div style={{ width: '100%' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <div>
                                                                        <strong>{pluginName}</strong> <small>(ID: {pluginId}, Quality: {pluginQuality})</small>
                                                                    </div>
                                                                    <Tag color={statusColor}>{pluginStatus}</Tag>
                                                                </div>
                                                                {pluginStatus !== 'Pending' && (
                                                                    <div style={{ display: 'flex', gap: '20px', marginTop: '5px' }}>
                                                                        <small>Time: {pluginTimeInMs}ms</small>
                                                                        <small>Requests: {pluginReqCount}</small>
                                                                        <small>Alerts: {pluginAlertCount}</small>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </List.Item>
                                                    );
                                                }}
                                            />
                                        </div>
                                    )}
                                </Panel>
                            </Collapse>
                        </div>
                    )}

                    <div className="scan-results-wrapper" style={{ marginTop: '20px' }}>
                        <div className="scan-results-header">
                            <h3 className="framework-title" style={{ margin: 0 }}>Scan Results</h3>
                            {alerts.length > 0 && (
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <Tag color="red">
                                        High: {alerts.filter(a => a.risk === 'High').length}
                                    </Tag>
                                    <Tag color="orange">
                                        Medium: {alerts.filter(a => a.risk === 'Medium').length}
                                    </Tag>
                                    <Tag color="yellow">
                                        Low: {alerts.filter(a => a.risk === 'Low').length}
                                    </Tag>
                                    <Tag color="blue">
                                        Info: {alerts.filter(a => a.risk === 'Informational').length}
                                    </Tag>
                                </div>
                            )}
                        </div>

                        <Table
                            columns={ZapGridColumns()}
                            dataSource={tableData}
                            onChange={onZapTableChange}
                            loading={loading || polling}
                            pagination={{ pageSize: 10 }}
                            expandable={{
                                expandedRowRender: (record) => (
                                    <div style={{ padding: '20px' }}>
                                        <h4>Description</h4>
                                        <p>{record.description}</p>

                                        <h4>Solution</h4>
                                        <p>{record.solution}</p>

                                        {record.evidence && (
                                            <>
                                                <h4>Evidence</h4>
                                                <p>{record.evidence}</p>
                                            </>
                                        )}

                                        {record.reference && (
                                            <>
                                                <h4>References</h4>
                                                <p style={{ whiteSpace: 'pre-line' }}>{record.reference}</p>
                                            </>
                                        )}
                                    </div>
                                ),
                            }}
                            style={{ marginTop: '1rem' }}
                        />
                    </div>
                </div>
            </div>

            {/* Modals for scan control */}
            {/* Stop Active Scan Modal */}
            <Modal
                title="Stop Active Scan"
                open={stopActiveScanModalVisible}
                onOk={handleStopActiveScan}
                onCancel={() => setStopActiveScanModalVisible(false)}
                okText="Stop Scan"
                cancelText="Cancel"
            >
                <p>Enter the ID of the active scan you want to stop:</p>
                <Input
                    placeholder="Scan ID"
                    value={activeScanId}
                    onChange={(e) => setActiveScanId(e.target.value)}
                    style={{ marginBottom: '10px' }}
                />
                <p style={{ color: 'gray' }}>This will stop the specified active scan.</p>
            </Modal>

            {/* Stop Spider Scan Modal */}
            <Modal
                title="Stop Spider Scan"
                open={stopSpiderScanModalVisible}
                onOk={handleStopSpiderScan}
                onCancel={() => setStopSpiderScanModalVisible(false)}
                okText="Stop Scan"
                cancelText="Cancel"
            >
                <p>Enter the ID of the spider scan you want to stop:</p>
                <Input
                    placeholder="Scan ID"
                    value={spiderScanId}
                    onChange={(e) => setSpiderScanId(e.target.value)}
                    style={{ marginBottom: '10px' }}
                />
                <p style={{ color: 'gray' }}>This will stop the specified spider scan.</p>
            </Modal>

            {/* Stop All Scans Modal */}
            <Modal
                title="Stop All Scans"
                open={stopAllScansModalVisible}
                onOk={handleStopAllScans}
                onCancel={() => setStopAllScansModalVisible(false)}
                okText="Stop All Scans"
                cancelText="Cancel"
            >
                <p style={{ marginBottom: '10px' }}>
                    <ExclamationCircleOutlined style={{ color: '#faad14', marginRight: '8px' }} />
                    Are you sure you want to stop all active and spider scans?
                </p>
                <p style={{ color: 'gray' }}>This will stop all currently running scans.</p>
            </Modal>

            {/* Emergency Stop Modal */}
            <Modal
                title="Emergency Stop"
                open={emergencyStopModalVisible}
                onOk={handleEmergencyStop}
                onCancel={() => setEmergencyStopModalVisible(false)}
                okText="Execute Emergency Stop"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
            >
                <p style={{ marginBottom: '10px' }}>
                    <ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: '8px' }} />
                    <strong>WARNING:</strong> This will forcefully stop all scans and clear all data!
                </p>
                <p style={{ color: 'gray' }}>
                    Emergency stop should only be used in critical situations. This action:
                </p>
                <ul style={{ color: 'gray' }}>
                    <li>Stops all active and spider scans</li>
                    <li>Clears all alerts</li>
                    <li>Creates a new session (clears all data)</li>
                </ul>
                <p style={{ color: '#ff4d4f' }}>This action cannot be undone!</p>
            </Modal>

            {/* List All Scans Modal */}
            <Modal
                title="All Current Scans"
                open={listAllScansModalVisible}
                onCancel={() => setListAllScansModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setListAllScansModalVisible(false)}>
                        Close
                    </Button>
                ]}
                width={800}
            >
                {allScans ? (
                    <div>
                        <h4>Active Scans ({allScans.total_active_scans})</h4>
                        {allScans.active_scans.length > 0 ? (
                            <List
                                dataSource={allScans.active_scans}
                                renderItem={(scan: any) => (
                                    <List.Item>
                                        <Card title={`Scan ID: ${scan.id}`} style={{ width: '100%' }}>
                                            <p><strong>State:</strong> {scan.state}</p>
                                            <p><strong>Progress:</strong> {scan.progress}%</p>
                                            <Space>
                                                <Button
                                                    type="primary"
                                                    onClick={() => {
                                                        setActiveScanId(scan.id);
                                                        setListAllScansModalVisible(false);
                                                        setStopActiveScanModalVisible(true);
                                                    }}
                                                >
                                                    Stop This Scan
                                                </Button>
                                            </Space>
                                        </Card>
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <p>No active scans running</p>
                        )}

                        <Divider />

                        <h4>Spider Scans ({allScans.total_spider_scans})</h4>
                        {allScans.spider_scans.length > 0 ? (
                            <List
                                dataSource={allScans.spider_scans}
                                renderItem={(scan: any) => (
                                    <List.Item>
                                        <Card title={`Scan ID: ${scan.id}`} style={{ width: '100%' }}>
                                            <p><strong>State:</strong> {scan.state}</p>
                                            <p><strong>Progress:</strong> {scan.progress}%</p>
                                            <Space>
                                                <Button
                                                    type="primary"
                                                    onClick={() => {
                                                        setSpiderScanId(scan.id);
                                                        setListAllScansModalVisible(false);
                                                        setStopSpiderScanModalVisible(true);
                                                    }}
                                                >
                                                    Stop This Scan
                                                </Button>
                                            </Space>
                                        </Card>
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <p>No spider scans running</p>
                        )}
                    </div>
                ) : (
                    <p>Loading scan information...</p>
                )}
            </Modal>
        </div>
    );
};

export default ZapPage;
