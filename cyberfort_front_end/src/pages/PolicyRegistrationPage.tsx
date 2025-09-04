import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Table, notification, Tooltip} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import usePolicyStore from "../store/usePolicyStore.ts";
import {useEffect, useState} from "react";
import {PolicyGridColumns, onPolicyTableChange} from "../constants/PolicyGridColumns.tsx";
import {exportPoliciesToPdf} from "../utils/policyPdfUtils.ts";

const PolicyRegistrationPage = () => {
    // Store access
    const {
        policies,
        policyStatuses,
        frameworks,
        objectives,
        policyFiles,
        selectedFilePreview,
        fetchPolicies,
        fetchPolicyStatuses,
        fetchFrameworks,
        fetchObjectives,
        fetchObjectivesByFrameworks,
        fetchPolicyFiles,
        fetchPolicyFilePreview,
        clearFilePreview,
        createPolicy,
        updatePolicy,
        deletePolicy,
        loading
    } = usePolicyStore();

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // Selected policy state
    const [selectedPolicy, setSelectedPolicy] = useState<string | null>(null);

    // Form state
    const [policyTitle, setPolicyTitle] = useState('');
    const [policyBody, setPolicyBody] = useState('');
    const [statusId, setStatusId] = useState<string | undefined>(undefined);
    const [frameworkIds, setFrameworkIds] = useState<string | undefined>(undefined);
    const [objectiveIds, setObjectiveIds] = useState<string | undefined>(undefined);

    // Parameters state
    const [companyName, setCompanyName] = useState('');

    // Policy file selection state
    const [selectedPolicyFile, setSelectedPolicyFile] = useState<string | undefined>(undefined);

    // Fetch dropdown options and policies on component mount
    useEffect(() => {
        const fetchData = async () => {
            await fetchPolicyStatuses();
            // fetchPolicies now also fetches frameworks, objectives, and their relationships
            await fetchPolicies();
            // Fetch policy files
            await fetchPolicyFiles();
        };
        fetchData();
    }, [fetchPolicyStatuses, fetchPolicies, fetchPolicyFiles]);

    // Handle framework selection change - fetch objectives when frameworks are selected
    const handleFrameworkChange = async (value: string | undefined) => {
        setFrameworkIds(value);
        // Clear current objective selection when frameworks change
        setObjectiveIds(undefined);
        
        // Fetch objectives for selected frameworks
        if (value) {
            await fetchObjectivesByFrameworks([value]);
        } else {
            // Clear objectives when no frameworks selected
            await fetchObjectivesByFrameworks([]);
        }
    };

    // Handle form submission
    const handleSave = async () => {
        if (!policyTitle || !statusId) {
            api.error({
                message: 'Policy Operation Failed',
                description: 'Please fill in all required fields',
                duration: 4,
            });
            return;
        }

        let success;
        const isUpdate = selectedPolicy !== null;

        // Convert objectiveIds to the format expected by the API
        const formattedObjectiveIds = objectiveIds ? [{
            id: objectiveIds,
            order: 1
        }] : [];

        if (isUpdate && selectedPolicy) {
            // Update existing policy
            success = await updatePolicy(
                selectedPolicy,
                policyTitle,
                null, // owner - not implemented in UI yet
                statusId,
                policyBody,
                frameworkIds ? [frameworkIds] : [],
                formattedObjectiveIds,
                companyName
            );
        } else {
            // Create new policy
            success = await createPolicy(
                policyTitle,
                null, // owner - not implemented in UI yet
                statusId,
                policyBody,
                frameworkIds ? [frameworkIds] : [],
                formattedObjectiveIds,
                companyName
            );
        }

        if (success) {
            api.success({
                message: isUpdate ? 'Policy Update Success' : 'Policy Creation Success',
                description: isUpdate ? 'Policy updated successfully' : 'Policy created successfully',
                duration: 4,
            });
            handleClear();
            // Refresh policies to show the newly created/updated policy
            fetchPolicies();
        } else {
            api.error({
                message: isUpdate ? 'Policy Update Failed' : 'Policy Creation Failed',
                description: isUpdate ? 'Failed to update policy' : 'Failed to create policy',
                duration: 4,
            });
        }
    };

    // Clear form
    const handleClear = () => {
        setPolicyTitle('');
        setPolicyBody('');
        setStatusId(undefined);
        setFrameworkIds(undefined);
        setObjectiveIds(undefined);
        setCompanyName('');
        setSelectedPolicy(null);
        setSelectedPolicyFile(undefined);
        clearFilePreview();
    };

    // Handle policy deletion
    const handleDelete = async () => {
        if (!selectedPolicy) {
            api.error({
                message: 'Policy Deletion Failed',
                description: 'Please select a policy to delete',
                duration: 4,
            });
            return;
        }

        const success = await deletePolicy(selectedPolicy);

        if (success) {
            api.success({
                message: 'Policy Deletion Success',
                description: 'Policy deleted successfully',
                duration: 4,
            });
            handleClear();
            // Refresh policies to update the table
            fetchPolicies();
        } else {
            api.error({
                message: 'Policy Deletion Failed',
                description: 'Failed to delete policy',
                duration: 4,
            });
        }
    };

    // Handle parameters save
    const handleSaveParameters = () => {
        // This would typically save parameters to the policy
        // For now, just show a notification
        api.success({
            message: 'Parameters Saved',
            description: 'Parameters saved successfully',
            duration: 4,
        });
    };

    // Handle PDF export
    const handleExportToPdf = async () => {
        try {
            await exportPoliciesToPdf(policies, 'policies-report');
            api.success({
                message: 'Export Success',
                description: 'Policies have been exported to PDF successfully.',
                duration: 4,
            });
        } catch (error) {
            console.error('PDF export error:', error);
            api.error({
                message: 'Export Failed',
                description: 'Failed to export policies to PDF. Please try again.',
                duration: 4,
            });
        }
    };

    // Handle policy file selection
    const handlePolicyFileChange = async (filename: string | undefined) => {
        setSelectedPolicyFile(filename);
        if (filename) {
            await fetchPolicyFilePreview(filename);
        } else {
            clearFilePreview();
        }
    };

    // Convert HTML to formatted plain text
    const convertHtmlToFormattedText = (html: string): string => {
        // First, identify and protect template placeholders (text inside < > that aren't HTML tags)
        // Common HTML tags to exclude from escaping
        const htmlTags = [
            'p', 'div', 'span', 'br', 'hr', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'table', 'tr', 'td', 'th',
            'thead', 'tbody', 'tfoot', 'blockquote', 'pre', 'code', 'sub', 'sup'
        ];
        
        // Replace template placeholders with escaped versions
        let processedHtml = html.replace(/<([^>]+)>/g, (match, content) => {
            // Check if this is an HTML tag (opening, closing, or self-closing)
            const tagMatch = content.match(/^\/?\s*(\w+)(?:\s|\/|$)/);
            if (tagMatch && htmlTags.includes(tagMatch[1].toLowerCase())) {
                return match; // Keep HTML tags as-is
            }
            // This is a template placeholder, escape it
            return `&lt;${content}&gt;`;
        });
        
        // Create a temporary div to parse HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = processedHtml;
        
        // Process different HTML elements to preserve structure
        const processNode = (node: Node): string => {
            if (node.nodeType === Node.TEXT_NODE) {
                return node.textContent || '';
            }
            
            if (node.nodeType === Node.ELEMENT_NODE) {
                const element = node as Element;
                let text = '';
                
                // Handle different HTML tags
                switch (element.tagName?.toLowerCase()) {
                    case 'br':
                        return '<br>';
                    case 'p':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<p>${text}</p>`;
                    case 'div':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<div>${text}</div>`;
                    case 'h1':
                    case 'h2':
                    case 'h3':
                    case 'h4':
                    case 'h5':
                    case 'h6':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<${element.tagName.toLowerCase()}>${text.toUpperCase()}</${element.tagName.toLowerCase()}>`;
                    case 'ul':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<ul>${text}</ul>`;
                    case 'ol':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<ol>${text}</ol>`;
                    case 'li':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<li>${text}</li>`;
                    case 'strong':
                    case 'b':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<strong>${text}</strong>`;
                    case 'em':
                    case 'i':
                        text = Array.from(element.childNodes).map(processNode).join('');
                        return `<em>${text}</em>`;
                    default:
                        return Array.from(element.childNodes).map(processNode).join('');
                }
            }
            
            return '';
        };
        
        const result = Array.from(tempDiv.childNodes).map(processNode).join('');
        // Clean up multiple newlines and trim
        return result.replace(/\n{3,}/g, '\n\n').trim();
    };

    // Handle copy formatted content to clipboard
    const handleCopyToClipboard = async () => {
        if (selectedFilePreview?.html_content) {
            try {
                const formattedText = convertHtmlToFormattedText(selectedFilePreview.html_content);
                await navigator.clipboard.writeText(formattedText);
                api.success({
                    message: 'Copied to Clipboard',
                    description: 'Policy content copied to clipboard successfully',
                    duration: 3,
                });
            } catch (error) {
                console.error('Error copying to clipboard:', error);
                api.error({
                    message: 'Copy Failed',
                    description: 'Failed to copy content to clipboard',
                    duration: 4,
                });
            }
        }
    };

    // Handle copy content directly to body textarea
    const handleCopyToBody = () => {
        if (selectedFilePreview?.html_content) {
            const formattedText = convertHtmlToFormattedText(selectedFilePreview.html_content);
            setPolicyBody(formattedText);
            api.success({
                message: 'Content Copied to Body',
                description: 'Policy content has been copied to the body field',
                duration: 3,
            });
        }
    };

    // Filter options for Select components
    const filterOption = (input: string, option?: { label: string; value: string }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    // Convert data for Select components
    const statusOptions = policyStatuses.map(status => ({
        label: status.status,
        value: status.id
    }));

    const frameworkOptions = frameworks.map(framework => ({
        label: framework.name,
        value: framework.id
    }));

    const objectiveOptions = objectives.map(objective => ({
        label: (
            <Tooltip title={objective.chapter_name ? `${objective.chapter_name} - ${objective.title}` : objective.title} placement="topLeft">
                <span>{objective.chapter_name ? `${objective.chapter_name} - ${objective.title}` : objective.title}</span>
            </Tooltip>
        ),
        value: objective.id
    }));

    const policyFileOptions = policyFiles.map(file => ({
        label: file.filename,
        value: file.filename
    }));

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h1 className="framework-title">Policies</h1>
                            <button
                                className="add-button"
                                onClick={handleExportToPdf}
                                disabled={loading || policies.length === 0}
                                style={{ fontSize: '14px', padding: '8px 16px' }}
                            >
                                Export to PDF
                            </button>
                        </div>
                        <Table
                            columns={PolicyGridColumns()}
                            dataSource={policies}
                            onChange={onPolicyTableChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {
                                return {
                                    onClick: () => {
                                        console.log(record);
                                        // Set selected policy
                                        setSelectedPolicy(record.id);
                                        // Populate form fields
                                        setPolicyTitle(record.title);
                                        setPolicyBody(record.body || '');
                                        setStatusId(record.status_id);
                                        setCompanyName(record.company_name || '');

                                        // Set frameworks and objectives if available in the record
                                        if (record.frameworks && record.frameworks.length > 0) {
                                            // Find framework ID based on first framework name (single selection)
                                            const selectedFramework = frameworks
                                                .find(framework => record.frameworks?.includes(framework.name));
                                            const selectedFrameworkId = selectedFramework?.id;
                                            setFrameworkIds(selectedFrameworkId);
                                            // Fetch objectives for selected framework
                                            if (selectedFrameworkId) {
                                                fetchObjectivesByFrameworks([selectedFrameworkId]);
                                            }
                                        } else {
                                            setFrameworkIds(undefined);
                                            fetchObjectivesByFrameworks([]);
                                        }

                                        if (record.objectives && record.objectives.length > 0) {
                                            // Find objective ID based on first objective title (single selection)
                                            const selectedObjective = objectives
                                                .find(objective => record.objectives?.includes(objective.title));
                                            const selectedObjectiveId = selectedObjective?.id;
                                            setObjectiveIds(selectedObjectiveId);
                                        } else {
                                            setObjectiveIds(undefined);
                                        }
                                    },
                                    style: { cursor: 'pointer'}
                                };
                            }}
                            rowKey="id"
                        />
                    </div>
                    <h3 className={'page-title'}>Policy Registration</h3>
                    <div className={'flex-row-wrap-space'} style={{marginTop:'1rem'}}>
                        <div className={'left_area'}>
                            <div>
                                <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', marginBottom: '1rem' }}>
                                    <Select
                                        showSearch
                                        style={{ width: '22%', height: '40px', marginRight: '10px' }}
                                        placeholder="Status"
                                        onChange={(value) => setStatusId(value)}
                                        options={statusOptions}
                                        filterOption={filterOption}
                                        value={statusId}
                                    />
                                    <Select
                                        showSearch
                                        style={{ width: '22%', height: '40px', position:'relative', top:'1px', marginRight: '10px' }}
                                        placeholder="Framework"
                                        onChange={handleFrameworkChange}
                                        options={frameworkOptions}
                                        filterOption={filterOption}
                                        value={frameworkIds}
                                        allowClear
                                    />
                                </div>
                                <div className='param-input-parent' style={{ flexDirection: 'row', alignItems: 'center', paddingTop: '0', marginTop: '0.5rem', marginBottom: '16px', overflowY: 'hidden' }}>
                                    <Select
                                        showSearch
                                        style={{ width: '44%', height: '40px' }}
                                        placeholder="Objective"
                                        onChange={(value) => setObjectiveIds(value)}
                                        options={objectiveOptions}
                                        filterOption={filterOption}
                                        value={objectiveIds}
                                        disabled={!frameworkIds}
                                        allowClear
                                    />
                                </div>
                            </div>
                            <div>
                                <div style={{marginTop: '3rem'}}>
                                    <label htmlFor="policyTitle" className={'styled-label'}>Title</label>
                                    <input
                                        id="policyTitle"
                                        type="text"
                                        className="framework-input"
                                        placeholder="title"
                                        style={{width: '80%', minWidth: '450px', maxWidth: '800px'}}
                                        value={policyTitle}
                                        onChange={(e) => setPolicyTitle(e.target.value)}
                                    />
                                </div>
                                <div style={{marginTop: '2rem'}}>
                                    <label htmlFor="policyBody" className={'styled-label'}>Body</label>
                                    <div
                                        id="policyBody"
                                        contentEditable
                                        className="framework-input-textarea"
                                        style={{
                                            width: '80%', 
                                            minWidth: '450px', 
                                            maxWidth: '800px', 
                                            height: '300px', 
                                            padding: '10px',
                                            border: '1px solid #ccc',
                                            outline: 'none',
                                            fontSize: '16px',
                                            borderRadius: '0.5rem',
                                            overflow: 'auto',
                                            color: policyBody.trim() === '' ? '#999' : '#000'
                                        }}
                                        dangerouslySetInnerHTML={{ 
                                            __html: policyBody.trim() === '' ? 'body' : policyBody 
                                        }}
                                        onInput={(e) => setPolicyBody(e.currentTarget.innerHTML)}
                                        onFocus={(e) => {
                                            if (policyBody.trim() === '') {
                                                e.currentTarget.innerHTML = '';
                                                e.currentTarget.style.color = '#000';
                                            }
                                        }}
                                        onBlur={(e) => {
                                            if (e.currentTarget.innerHTML.trim() === '') {
                                                e.currentTarget.innerHTML = 'body';
                                                e.currentTarget.style.color = '#999';
                                                setPolicyBody('');
                                            }
                                        }}
                                    />
                                </div>

                                <div style={{marginTop: '2rem', marginBottom: '3rem'}}>
                                    <label htmlFor="policyFileSelect" className={'styled-label'}>Policy Templates</label>
                                    <Select
                                        id="policyFileSelect"
                                        showSearch
                                        style={{ width: '80%', minWidth: '450px', maxWidth: '800px', display: 'block' }}
                                        placeholder="Select a policy template to preview"
                                        onChange={handlePolicyFileChange}
                                        options={policyFileOptions}
                                        filterOption={filterOption}
                                        value={selectedPolicyFile}
                                        allowClear
                                    />
                                </div>

                                {selectedFilePreview && (
                                    <div style={{marginTop: '2rem'}}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <label className={'styled-label'}>Policy Preview - {selectedFilePreview.filename}</label>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="add-button"
                                                    onClick={handleCopyToClipboard}
                                                    style={{ fontSize: '12px', padding: '6px 12px' }}
                                                >
                                                    Copy Content
                                                </button>
                                                <button
                                                    className="add-button"
                                                    onClick={handleCopyToBody}
                                                    style={{ fontSize: '12px', padding: '6px 12px' }}
                                                >
                                                    Copy to Body
                                                </button>
                                            </div>
                                        </div>
                                        <div 
                                            style={{
                                                width: '80%',
                                                minWidth: '450px',
                                                maxWidth: '800px',
                                                height: '300px',
                                                border: '1px solid #d9d9d9',
                                                borderRadius: '4px',
                                                padding: '10px',
                                                overflow: 'auto',
                                                backgroundColor: '#fafafa',
                                                fontSize: '14px',
                                                lineHeight: '1.6'
                                            }}
                                            dangerouslySetInnerHTML={{ __html: selectedFilePreview.html_content }}
                                        />
                                        {selectedFilePreview.conversion_messages.length > 0 && (
                                            <div style={{ marginTop: '0.5rem', fontSize: '12px', color: '#666' }}>
                                                <strong>Conversion notes:</strong>
                                                <ul>
                                                    {selectedFilePreview.conversion_messages.map((message, index) => (
                                                        <li key={index}>{message}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className='param-input-parent' style={{ flexDirection: 'row', alignItems: 'center', paddingTop: '0', marginTop: '2rem' }}>
                                    <button
                                        className="add-button"
                                        onClick={handleClear}
                                        disabled={loading}
                                        style={{ marginRight: '5px' }}
                                    >
                                        Clear
                                    </button>
                                    <button
                                        className="delete-button"
                                        style={{ marginRight: '5px' }}
                                        onClick={handleDelete}
                                        disabled={loading || !selectedPolicy}
                                    >
                                        Delete
                                    </button>
                                    <button
                                        className="add-button"
                                        onClick={handleSave}
                                        disabled={loading}
                                    >
                                        {loading ? 'Saving...' : selectedPolicy ? 'Update' : 'Save'}
                                    </button>
                                </div>
                            </div>

                        </div>
                        <div className={'right_area'}>
                            <h3 className={'page-title'} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                Parameters
                                <button
                                    className="add-button"
                                    onClick={handleSaveParameters}
                                    disabled={loading}
                                >
                                    Save
                                </button>
                            </h3>
                            <div className='param-input-parent'>
                                <input
                                    type="text"
                                    className="param-input"
                                    placeholder="p_company_name"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PolicyRegistrationPage;
