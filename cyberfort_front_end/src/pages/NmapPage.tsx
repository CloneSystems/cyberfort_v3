import HeaderBar from "../components/HeaderBar.tsx";
import { Menu, notification, Select } from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import { useState } from "react";


const NmapPage = () => {
    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // State for scan type selection
    const [scanType, setScanType] = useState('basic');

    // Toggle ports field visibility based on scan type
    const showPortsField = scanType === 'ports';

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'} style={{ maxWidth: '1000px' }}>
                    <h3 className={'page-title'}>Network Scanner</h3>

                        <label htmlFor="target" className="styled-label" style={{marginTop:'30px'}}>Target IP/Domain/Network:</label>
                        <input
                            type="text"
                            id="target"
                            className="standard-input"
                            style={{ width: '100%', marginRight: '0' }}
                            placeholder="e.g., 192.168.1.1 or example.com"
                        />

                        <label htmlFor="scanType" className="styled-label">Select Scan Type:</label>
                        <Select
                            id="scanType"
                            className="standard-dropdown"
                            style={{ width: '100%', marginRight: '0' }}
                            value={scanType}
                            onChange={(value) => setScanType(value)}
                            options={[
                                { value: 'basic', label: 'Basic Scan' },
                                { value: 'ports', label: 'Specific Port Scan' },
                                { value: 'all_ports', label: 'All Ports Scan' },
                                { value: 'aggressive', label: 'Aggressive Scan' },
                                { value: 'os', label: 'OS Detection' },
                                { value: 'network', label: 'Network Scan' },
                                { value: 'stealth', label: 'Stealth Scan' },
                                { value: 'no_ping', label: 'No Ping Scan' },
                                { value: 'fast', label: 'Fast Scan' }
                            ]}
                        />

                        {showPortsField && (
                            <div>
                                <label htmlFor="ports" className="styled-label">Ports (e.g., 22,80,443):</label>
                                <input
                                    type="text"
                                    id="ports"
                                    className="standard-input"
                                    style={{ width: '100%', marginRight: '0' }}
                                    placeholder="e.g., 22,80,443"
                                />
                            </div>
                        )}

                        <button
                            className="add-button"
                            style={{ width: '100%', marginTop: '20px', borderRadius: '5px' }}
                        >
                            Run Scan
                        </button>

                        <pre style={{
                            background: '#eef',
                            padding: '15px',
                            borderRadius: '8px',
                            marginTop: '20px',
                            whiteSpace: 'pre-wrap',
                            wordWrap: 'break-word',
                            fontSize: '14px',
                            maxHeight: '400px',
                            overflowY: 'auto'
                        }}>
                            {/* Scan results will appear here */}
                            Scan Results:
                        </pre>

                </div>
            </div>
        </div>
    );
};

export default NmapPage;
