import HeaderBar from "../components/HeaderBar.tsx";
import {AutoComplete, Menu, Select, Table, notification} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import useRiskStore from "../store/useRiskStore.ts";
import {useEffect, useState} from "react";
import {RisksGridColumns, onRisksTableChange} from "../constants/RisksGridColumns.tsx";
import {exportRisksToPdf} from "../utils/riskPdfUtils.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { RisksInfo } from "../constants/infoContent.tsx";

const RiskRegistrationPage = () => {
    // Store access
    const {
        risks,
        productTypes,
        riskCategories,
        riskSeverities,
        riskStatuses,
        fetchRisks,
        fetchProductTypes,
        fetchRiskCategories,
        fetchRiskSeverities,
        fetchRiskStatuses,
        createRisk,
        updateRisk,
        deleteRisk
    } = useRiskStore();


    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // Selected risk state
    const [selectedRisk, setSelectedRisk] = useState<string | null>(null);

    // Filtered data state for PDF export
    const [filteredRisks, setFilteredRisks] = useState(risks);

    // Form state
    const [productTypeId, setProductTypeId] = useState<string | undefined>(undefined);
    const [riskCategoryName, setRiskCategoryName] = useState('');
    const [riskDescription, setRiskDescription] = useState('');
    const [potentialImpact, setPotentialImpact] = useState('');
    const [controls, setControls] = useState('');
    const [statusId, setStatusId] = useState<string | undefined>(undefined);
    const [likelihoodId, setLikelihoodId] = useState<string | undefined>(undefined);
    const [severityId, setSeverityId] = useState<string | undefined>(undefined);
    const [residualRiskId, setResidualRiskId] = useState<string | undefined>(undefined);

    // Risk categories for autocomplete
    const [filteredRiskCategories, setFilteredRiskCategories] = useState<{ id: string; value: string }[]>([]);

    // Fetch dropdown options and risks on component mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Execute all fetch operations sequentially
                await fetchProductTypes();
                await fetchRiskSeverities();
                await fetchRiskStatuses();
                await fetchRiskCategories();
                await fetchRisks();
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();
    }, [fetchProductTypes, fetchRiskSeverities, fetchRiskStatuses, fetchRiskCategories, fetchRisks]);


    // Update autocomplete options when risk categories or product type changes
    useEffect(() => {
        // Filter risk categories based on selected product type
        const filteredCategories = productTypeId
            ? riskCategories.filter(category => category.product_type_id === productTypeId)
            : riskCategories;

        const options = filteredCategories.map(category => ({
            id: category.id,
            value: category.risk_category_name
        }));
        setFilteredRiskCategories(options);
    }, [riskCategories, productTypeId]);

    // Handle risk category selection
    const handleRiskCategorySelect = (value: string) => {
        const selectedCategory = riskCategories.find(category => category.risk_category_name === value);
        if (selectedCategory) {
            setRiskCategoryName(selectedCategory.risk_category_name);
            setRiskDescription(selectedCategory.risk_category_description || '');
            setPotentialImpact(selectedCategory.risk_potential_impact || '');
            setControls(selectedCategory.risk_control || '');
        }
    };

    // Filter options for autocomplete and select components
    const filterOption = (inputValue: string, option: {id: string; value: string} | undefined) => {
        return option!.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1;
    };

    // Handle form submission
    const handleSave = async () => {
        if (!productTypeId || !riskCategoryName || !statusId || !likelihoodId || !severityId || !residualRiskId) {
            api.error({
                message: 'Risk Operation Failed',
                description: 'Please fill in all required fields',
                duration: 4,
            });
            return;
        }

        let success;
        const isUpdate = selectedRisk !== null;

        try {
            if (isUpdate && selectedRisk) {
                // Update existing risk
                success = await updateRisk(
                    selectedRisk,
                    productTypeId,
                    riskCategoryName,
                    riskDescription,
                    potentialImpact,
                    controls,
                    likelihoodId,
                    residualRiskId,
                    severityId,
                    statusId
                );
            } else {
                // Create new risk
                success = await createRisk(
                    productTypeId,
                    riskCategoryName,
                    riskDescription,
                    potentialImpact,
                    controls,
                    likelihoodId,
                    residualRiskId,
                    severityId,
                    statusId
                );
            }

            if (success) {
                api.success({
                    message: isUpdate ? 'Risk Update Success' : 'Risk Creation Success',
                    description: isUpdate ? 'Risk updated successfully' : 'Risk created successfully',
                    duration: 4,
                });
                handleClear();
                // Refresh risks to show the newly created/updated risk
                const refreshRisks = async () => {
                    try {
                        // Fetch risks
                        await fetchRisks();
                    } catch (error) {
                        console.error('Error refreshing risks:', error);
                    }
                };
                refreshRisks();
            } else {
                api.error({
                    message: isUpdate ? 'Risk Update Failed' : 'Risk Creation Failed',
                    description: isUpdate ? 'Failed to update risk' : 'Failed to create risk',
                    duration: 4,
                });
            }
        } catch (error) {
            console.error('Error saving risk:', error);
            api.error({
                message: isUpdate ? 'Risk Update Failed' : 'Risk Creation Failed',
                description: 'An unexpected error occurred',
                duration: 4,
            });
        }
    };

    // Clear form
    const handleClear = () => {
        setProductTypeId(undefined);
        setRiskCategoryName('');
        setRiskDescription('');
        setPotentialImpact('');
        setControls('');
        setStatusId(undefined);
        setLikelihoodId(undefined);
        setSeverityId(undefined);
        setResidualRiskId(undefined);
        setSelectedRisk(null);
    };

    // Handle risk deletion
    const handleDelete = async () => {
        if (!selectedRisk) {
            api.error({
                message: 'Risk Deletion Failed',
                description: 'Please select a risk to delete',
                duration: 4,
            });
            return;
        }

        try {
            const success = await deleteRisk(selectedRisk);

            if (success) {
                api.success({
                    message: 'Risk Deletion Success',
                    description: 'Risk deleted successfully',
                    duration: 4,
                });
                handleClear();
                // Refresh risks to update the table
                const refreshRisks = async () => {
                    try {
                        // Fetch risks
                        await fetchRisks();
                    } catch (error) {
                        console.error('Error refreshing risks:', error);
                    }
                };
                refreshRisks();
            } else {
                api.error({
                    message: 'Risk Deletion Failed',
                    description: 'Failed to delete risk',
                    duration: 4,
                });
            }
        } catch (error) {
            console.error('Error deleting risk:', error);
            api.error({
                message: 'Risk Deletion Failed',
                description: 'An unexpected error occurred',
                duration: 4,
            });
        }
    };

    // Handle table change (filters, sorting, pagination)
    const handleTableChange = (pagination: any, filters: any, sorter: any, extra: any) => {
        console.log('Table params:', pagination, filters, sorter, extra);
        // Update filtered risks based on the current data shown in the table
        setFilteredRisks(extra.currentDataSource);
    };

    // Handle PDF export
    const handleExportToPdf = async () => {
        try {
            // Use filtered risks if available, otherwise use all risks
            const risksToExport = filteredRisks.length > 0 ? filteredRisks : risks;
            await exportRisksToPdf(risksToExport, riskSeverities, 'risks-report');
            api.success({
                message: 'Export Success',
                description: `${risksToExport.length} risk(s) have been exported to PDF successfully.`,
                duration: 4,
            });
        } catch (error) {
            console.error('PDF export error:', error);
            api.error({
                message: 'Export Failed',
                description: 'Failed to export risks to PDF. Please try again.',
                duration: 4,
            });
        }
    };

    // Convert data for Select components
    const productTypeOptions = productTypes.map(type => ({
        label: type.name,
        value: type.id
    }));

    const statusOptions = riskStatuses.map(status => ({
        label: status.risk_status_name,
        value: status.id
    }));

    const severityOptions = riskSeverities.map(severity => ({
        label: severity.risk_severity_name,
        value: severity.id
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
                                title="Risks" 
                                infoContent={RisksInfo}
                                className="framework-title"
                            />
                            <button
                                className="add-button"
                                onClick={handleExportToPdf}
                                disabled={risks.length === 0}
                                style={{ fontSize: '14px', padding: '8px 16px' }}
                            >
                                Export to PDF
                            </button>
                        </div>
                        <Table
                            columns={RisksGridColumns()}
                            dataSource={risks}
                            onChange={handleTableChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {
                                return {
                                    onClick: () => {
                                        console.log(record);
                                        // Set selected risk
                                        setSelectedRisk(record.id);
                                        // Populate form fields
                                        setProductTypeId(record.product_type_id);
                                        setRiskCategoryName(record.risk_category_name);
                                        setRiskDescription(record.risk_category_description || '');
                                        setPotentialImpact(record.risk_potential_impact || '');
                                        setControls(record.risk_control || '');
                                        setStatusId(record.risk_status_id);
                                        setLikelihoodId(record.likelihood);
                                        setSeverityId(record.risk_severity_id);
                                        setResidualRiskId(record.residual_risk);
                                    },
                                    style: { cursor: 'pointer'}
                                };
                            }}
                            rowKey="id"
                        />
                    </div>
                    <InfoTitle 
                        title="Risk Registration/Assessment" 
                        infoContent={RisksInfo}
                        className="page-title"
                    />
                    <div className='standard-item-row-container'>
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Type of Product"
                            onChange={(value) => setProductTypeId(value)}
                            options={productTypeOptions}
                            filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                            value={productTypeId}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Status"
                            onChange={(value) => setStatusId(value)}
                            options={statusOptions}
                            filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                            value={statusId}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Likelihood"
                            onChange={(value) => setLikelihoodId(value)}
                            options={severityOptions}
                            filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                            value={likelihoodId}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Severity"
                            onChange={(value) => setSeverityId(value)}
                            options={severityOptions}
                            filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                            value={severityId}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Residual Risk"
                            onChange={(value) => setResidualRiskId(value)}
                            options={severityOptions}
                            filterOption={(input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())}
                            value={residualRiskId}
                        />
                    </div>
                    <div className='standard-item-row-container' style={{ marginTop: '0.5rem' }}>
                        <AutoComplete
                            className='standard-dropdown'
                            options={filteredRiskCategories}
                            placeholder="Risk Category"
                            filterOption={filterOption}
                            value={riskCategoryName}
                            onChange={(value) => setRiskCategoryName(value)}
                            onSelect={handleRiskCategorySelect}
                            style={{ width: '400px !important', minWidth: '400px !important' }}
                        />
                        <AutoComplete
                            className='standard-dropdown'
                            placeholder="Description"
                            value={riskDescription}
                            onChange={(value) => setRiskDescription(value)}
                            style={{ width: '400px !important', minWidth: '400px !important' }}
                        />
                    </div>
                    <div className='standard-item-row-container' style={{ marginTop: '0.5rem' }}>
                        <AutoComplete
                            className='standard-dropdown'
                            placeholder="Potential Impact"
                            value={potentialImpact}
                            onChange={(value) => setPotentialImpact(value)}
                            style={{ width: '400px !important', minWidth: '400px !important' }}
                        />
                        <AutoComplete
                            className='standard-dropdown'
                            placeholder="Controls"
                            value={controls}
                            onChange={(value) => setControls(value)}
                            style={{ width: '400px !important', minWidth: '400px !important' }}
                        />
                    </div>
                    <div className='simple-item-row-container'>
                        <button
                            className="add-button"
                            onClick={handleSave}
                        >
                            {selectedRisk ? 'Update' : 'Save'}
                        </button>
                        <button
                            className="add-button"
                            style={{marginLeft:'5px'}}
                            onClick={handleClear}
                        >
                            Clear
                        </button>
                        <button
                            className="delete-button"
                            style={{marginLeft:'5px'}}
                            onClick={handleDelete}
                            disabled={!selectedRisk}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RiskRegistrationPage;
