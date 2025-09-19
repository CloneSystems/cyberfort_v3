import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Table, notification, Tooltip} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import usePolicyStore from "../store/usePolicyStore.ts";
import {useEffect, useState} from "react";
import {PolicyGridColumns, onPolicyTableChange} from "../constants/PolicyGridColumns.tsx";
import {exportPoliciesToPdf} from "../utils/policyPdfUtils.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { PoliciesInfo } from "../constants/infoContent.tsx";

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
            // Refresh policies to show the newly created/updated policy with full relations
            await fetchPolicies();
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
            await fetchPolicies();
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

    // Convert HTML to formatted plain text with preserved formatting
    const convertHtmlToFormattedText = (html: string): string => {
        // First, decode HTML entities to get proper characters
        let processedHtml = html
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
        
        // Identify template placeholders (text inside < > that aren't HTML tags)
        const htmlTags = [
            'p', 'div', 'span', 'br', 'hr', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'table', 'tr', 'td', 'th',
            'thead', 'tbody', 'tfoot', 'blockquote', 'pre', 'code', 'sub', 'sup'
        ];
        
        // Replace template placeholders with * markers
        processedHtml = processedHtml.replace(/<([^>]+)>/g, (match, content) => {
            const tagMatch = content.match(/^\/?\s*(\w+)(?:\s|\/|$)/);
            if (tagMatch && htmlTags.includes(tagMatch[1].toLowerCase())) {
                return match; // Keep HTML tags as-is
            }
            return `*${content}*`; // Use * markers for template placeholders
        });
        
        // Convert HTML patterns to text
        processedHtml = processedHtml
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/p>/gi, '\n\n')
            .replace(/<p[^>]*>/gi, '')
            .replace(/<\/div>/gi, '\n')
            .replace(/<div[^>]*>/gi, '')
            .replace(/<li[^>]*>/gi, '• ')
            .replace(/<\/li>/gi, '\n')
            .replace(/<\/ul>/gi, '\n')
            .replace(/<ul[^>]*>/gi, '')
            .replace(/<\/ol>/gi, '\n')
            .replace(/<ol[^>]*>/gi, '')
            .replace(/<h[1-6][^>]*>/gi, '')
            .replace(/<\/h[1-6]>/gi, '\n\n');
        
        // Remove all remaining HTML tags (including nested bold/italic)
        processedHtml = processedHtml.replace(/<[^>]+>/g, '');
        
        // Clean up whitespace and newlines
        processedHtml = processedHtml
            .replace(/\n{3,}/g, '\n\n') // Replace 3+ newlines with 2
            .replace(/[ \t]+/g, ' ')     // Replace multiple spaces/tabs with single space
            .replace(/\n /g, '\n')       // Remove spaces at start of new lines
            .replace(/ \n/g, '\n')       // Remove spaces at end of lines
            .trim();
        
        return processedHtml;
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

    // Handle copy content directly to body textarea (with formatting indicators)
    const handleCopyToBody = () => {
        if (selectedFilePreview?.html_content) {
            const formattedText = convertHtmlToFormattedTextWithIndicators(selectedFilePreview.html_content);
            setPolicyBody(formattedText);
            api.success({
                message: 'Content Copied to Body',
                description: 'Policy content has been copied to the body field with formatting indicators',
                duration: 3,
            });
        }
    };

    // Convert HTML to formatted plain text with bold/italic indicators
    const convertHtmlToFormattedTextWithIndicators = (html: string): string => {
        // First, decode HTML entities to get proper characters
        let processedHtml = html
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
        
        // Identify template placeholders (text inside < > that aren't HTML tags)
        const htmlTags = [
            'p', 'div', 'span', 'br', 'hr', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'table', 'tr', 'td', 'th',
            'thead', 'tbody', 'tfoot', 'blockquote', 'pre', 'code', 'sub', 'sup'
        ];
        
        // Replace template placeholders with * markers
        processedHtml = processedHtml.replace(/<([^>]+)>/g, (match, content) => {
            const tagMatch = content.match(/^\/?\s*(\w+)(?:\s|\/|$)/);
            if (tagMatch && htmlTags.includes(tagMatch[1].toLowerCase())) {
                return match; // Keep HTML tags as-is
            }
            return `*${content}*`; // Use * markers for template placeholders
        });
        
        // Convert HTML patterns to text with markdown-style indicators
        processedHtml = processedHtml
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/p>/gi, '\n\n')
            .replace(/<p[^>]*>/gi, '')
            .replace(/<\/div>/gi, '\n')
            .replace(/<div[^>]*>/gi, '')
            .replace(/<li[^>]*>/gi, '• ')
            .replace(/<\/li>/gi, '\n')
            .replace(/<\/ul>/gi, '\n')
            .replace(/<ul[^>]*>/gi, '')
            .replace(/<\/ol>/gi, '\n')
            .replace(/<ol[^>]*>/gi, '')
            .replace(/<h[1-6][^>]*>/gi, '')
            .replace(/<\/h[1-6]>/gi, '\n\n')
            // Convert bold and italic to markdown-style indicators
            .replace(/<(strong|b)[^>]*>/gi, '**')
            .replace(/<\/(strong|b)>/gi, '**')
            .replace(/<(em|i)[^>]*>/gi, '*')
            .replace(/<\/(em|i)>/gi, '*');
        
        // Remove any remaining HTML tags
        processedHtml = processedHtml.replace(/<[^>]+>/g, '');
        
        // Clean up whitespace and newlines
        processedHtml = processedHtml
            .replace(/\n{3,}/g, '\n\n') // Replace 3+ newlines with 2
            .replace(/[ \t]+/g, ' ')     // Replace multiple spaces/tabs with single space
            .replace(/\n /g, '\n')       // Remove spaces at start of new lines
            .replace(/ \n/g, '\n')       // Remove spaces at end of lines
            .trim();
        
        return processedHtml;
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
        label: framework.organisation_domain ? `${framework.name}(${framework.organisation_domain})` : framework.name,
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
                            <InfoTitle 
                                title="Policies" 
                                infoContent={PoliciesInfo}
                                className="framework-title"
                            />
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
                                        console.log('Row clicked, record:', record);
                                        console.log('Available frameworks:', frameworks);

                                        if (record.frameworks && record.frameworks.length > 0) {
                                            // Find framework ID based on first framework name (single selection)
                                            const selectedFramework = frameworks
                                                .find(framework => record.frameworks?.includes(framework.name));
                                            const selectedFrameworkId = selectedFramework?.id;

                                            console.log('Selected framework:', selectedFramework);
                                            console.log('Selected framework ID:', selectedFrameworkId);

                                            setFrameworkIds(selectedFrameworkId);
                                            // Fetch objectives for selected framework and then set the objective
                                            if (selectedFrameworkId) {
                                                fetchObjectivesByFrameworks([selectedFrameworkId]).then(() => {
                                                    // After fetching objectives, find and set the selected objective
                                                    if (record.objectives && record.objectives.length > 0) {
                                                        // Wait a bit for the objectives state to update
                                                        setTimeout(() => {
                                                            const currentObjectives = usePolicyStore.getState().objectives;
                                                            console.log('Available objectives:', currentObjectives);
                                                            const selectedObjective = currentObjectives
                                                                .find(objective => record.objectives?.includes(objective.title));
                                                            const selectedObjectiveId = selectedObjective?.id;
                                                            console.log('Selected objective:', selectedObjective);
                                                            console.log('Selected objective ID:', selectedObjectiveId);
                                                            setObjectiveIds(selectedObjectiveId);
                                                        }, 100);
                                                    }
                                                });
                                            }
                                        } else {
                                            setFrameworkIds(undefined);
                                            setObjectiveIds(undefined);
                                            fetchObjectivesByFrameworks([]);
                                        }
                                    },
                                    style: { cursor: 'pointer'}
                                };
                            }}
                            rowKey="id"
                        />
                    </div>
                    <InfoTitle 
                        title="Policy Registration" 
                        infoContent={PoliciesInfo}
                        className="page-title"
                    />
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
                                    <textarea
                                        id="policyBody"
                                        className="framework-input-textarea"
                                        placeholder="body"
                                        value={policyBody}
                                        onChange={(e) => setPolicyBody(e.target.value)}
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
                                            resize: 'vertical',
                                            fontFamily: 'inherit'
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
