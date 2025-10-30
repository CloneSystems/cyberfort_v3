import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Table, notification, Tooltip} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import useProductStore from "../store/useProductStore.ts";
import {useEffect, useState} from "react";
import {ProductsGridColumns, onProductsTableChange} from "../constants/ProductsGridColumns.tsx";
import {exportProductsToPdf} from "../utils/productPdfUtils.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { ProductsInfo } from "../constants/infoContent.tsx";

const ProductRegistrationPage = () => {
    // Store access
    const {
        products,
        productStatuses,
        economicOperators,
        productTypes,
        criticalities,
        fetchProducts,
        fetchProductStatuses,
        fetchEconomicOperators,
        fetchProductTypes,
        fetchCriticalities,
        createProduct,
        updateProduct,
        deleteProduct,
        loading
    } = useProductStore();

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // Selected product state
    const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

    // Filtered data state for PDF export
    const [filteredProducts, setFilteredProducts] = useState(products);

    // Form state
    const [productName, setProductName] = useState('');
    const [productVersion, setProductVersion] = useState('');
    const [justification, setJustification] = useState('');
    const [license, setLicense] = useState('');
    const [description, setDescription] = useState('');
    const [sbom, setSbom] = useState('');
    const [statusId, setStatusId] = useState<string | undefined>(undefined);
    const [operatorId, setOperatorId] = useState<string | undefined>(undefined);
    const [productTypeId, setProductTypeId] = useState<string | undefined>(undefined);
    const [criticalityId, setCriticalityId] = useState<string | undefined>(undefined);

    // Fetch dropdown options and products on component mount
    useEffect(() => {
        const fetchData = async () => {
            await fetchProductStatuses();
            await fetchEconomicOperators();
            await fetchProductTypes();
            await fetchCriticalities();
            await fetchProducts();
        };
        fetchData();
    }, [fetchProductStatuses, fetchEconomicOperators, fetchProductTypes, fetchCriticalities, fetchProducts]);

    // Handle form submission
    const handleSave = async () => {
        if (!productName || !productVersion || !justification || !license || !description ||
            !statusId || !operatorId || !productTypeId) {
            api.error({
                message: 'Product Operation Failed',
                description: 'Please fill in all required fields',
                duration: 4,
            });
            return;
        }

        let success;
        const isUpdate = selectedProduct !== null;

        // Extract the actual criticality ID and option value from the combined value
        const actualCriticalityId = criticalityId ? getCriticalityIdFromValue(criticalityId) : undefined;
        const criticalityOptionValue = criticalityId ? getCriticalityOptionValueFromCombinedValue(criticalityId) : undefined;

        if (isUpdate && selectedProduct) {
            // Update existing product
            success = await updateProduct(
                selectedProduct,
                productName,
                productVersion,
                justification,
                license,
                description,
                sbom,
                statusId,
                operatorId,
                productTypeId,
                actualCriticalityId,
                criticalityOptionValue
            );
        } else {
            // Create new product
            success = await createProduct(
                productName,
                productVersion,
                justification,
                license,
                description,
                sbom,
                statusId,
                operatorId,
                productTypeId,
                actualCriticalityId,
                criticalityOptionValue
            );
        }

        if (success) {
            api.success({
                message: isUpdate ? 'Product Update Success' : 'Product Creation Success',
                description: isUpdate ? 'Product updated successfully' : 'Product created successfully',
                duration: 4,
            });
            handleClear();
            // Refresh products to show the newly created/updated product
            fetchProducts();
        } else {
            api.error({
                message: isUpdate ? 'Product Update Failed' : 'Product Creation Failed',
                description: isUpdate ? 'Failed to update product' : 'Failed to create product',
                duration: 4,
            });
        }
    };

    // Clear form
    const handleClear = () => {
        setProductName('');
        setProductVersion('');
        setJustification('');
        setLicense('');
        setDescription('');
        setSbom('');
        setStatusId(undefined);
        setOperatorId(undefined);
        setProductTypeId(undefined);
        setCriticalityId(undefined);
        setSelectedProduct(null);
    };

    // Handle product deletion
    const handleDelete = async () => {
        if (!selectedProduct) {
            api.error({
                message: 'Product Deletion Failed',
                description: 'Please select a product to delete',
                duration: 4,
            });
            return;
        }

        const success = await deleteProduct(selectedProduct);

        if (success) {
            api.success({
                message: 'Product Deletion Success',
                description: 'Product deleted successfully',
                duration: 4,
            });
            handleClear();
            // Refresh products to update the table
            fetchProducts();
        } else {
            api.error({
                message: 'Product Deletion Failed',
                description: 'Failed to delete product',
                duration: 4,
            });
        }
    };

    // Filter options for Select components
    const filterOption = (input: string, option?: { label: string; value: string }) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase());

    // Custom filter for criticality Select (handles nested structure and title property)
    const filterCriticalityOption = (input: string, option?: any) => {
        if (!option) return false;
        // For group titles (criticality names)
        if (option.title && typeof option.title === 'string') {
            return option.title.toLowerCase().includes(input.toLowerCase());
        }
        // For option labels (criticality option values) - we need to extract text from nested options
        if (option.options) {
            return option.options.some((nestedOption: any) => {
                // Extract the text content from the tooltip/span structure
                const textContent = nestedOption.label?.props?.title ||
                                  nestedOption.label?.props?.children?.props?.children ||
                                  '';
                return typeof textContent === 'string' &&
                       textContent.toLowerCase().includes(input.toLowerCase());
            });
        }
        return false;
    };

    // Convert data for Select components
    const statusOptions = productStatuses.map(status => ({
        label: status.status,
        value: status.id
    }));

    const operatorOptions = economicOperators.map(operator => ({
        label: operator.name,
        value: operator.id
    }));

    const typeOptions = productTypes.map(type => ({
        label: type.name,
        value: type.id
    }));

    // Convert criticalities data for grouped Select component
    const criticalityOptions = criticalities.map(criticality => ({
        label: <span>{criticality.label}</span>,
        title: criticality.label,
        options: criticality.options.map(option => ({
            label: (
                <Tooltip title={option.value} placement="topLeft">
                    <span>{option.value}</span>
                </Tooltip>
            ),
            value: `${criticality.id}:${option.id}`
        }))
    }));

    // Helper function to extract criticality ID from the combined value
    const getCriticalityIdFromValue = (value: string) => {
        return value ? value.split(':')[0] : undefined;
    };

    // Helper function to extract criticality option value from the combined value
    const getCriticalityOptionValueFromCombinedValue = (value: string) => {
        if (!value) return undefined;
        const [criticalityId, optionId] = value.split(':');
        for (const criticality of criticalities) {
            if (criticality.id === criticalityId) {
                const option = criticality.options.find(opt => opt.id === optionId);
                return option ? option.value : undefined;
            }
        }
        return undefined;
    };

    // Helper function to find the combined value for a given criticality ID and value
    const getCombinedValueForCriticalityValue = (criticalityValue: string) => {
        for (const criticality of criticalities) {
            for (const option of criticality.options) {
                if (option.value === criticalityValue) {
                    return `${criticality.id}:${option.id}`;
                }
            }
        }
        return undefined;
    };

    // Helper function to find the combined value for a given criticality ID (fallback to first option)
    const getCombinedValueForCriticalityId = (criticalityId: string) => {
        for (const criticality of criticalities) {
            if (criticality.id === criticalityId && criticality.options.length > 0) {
                return `${criticality.id}:${criticality.options[0].id}`;
            }
        }
        return undefined;
    };

    // Handle table change (filters, sorting, pagination)
    const handleTableChange = (pagination: any, filters: any, sorter: any, extra: any) => {
        console.log('Table params:', pagination, filters, sorter, extra);
        // Update filtered products based on the current data shown in the table
        setFilteredProducts(extra.currentDataSource);
    };

    // Handle PDF export
    const handleExportToPdf = async () => {
        try {
            // Use filtered products if available, otherwise use all products
            const productsToExport = filteredProducts.length > 0 ? filteredProducts : products;
            await exportProductsToPdf(productsToExport, 'products-report');
            api.success({
                message: 'Export Success',
                description: `${productsToExport.length} product(s) have been exported to PDF successfully.`,
                duration: 4,
            });
        } catch (error) {
            console.error('PDF export error:', error);
            api.error({
                message: 'Export Failed',
                description: 'Failed to export products to PDF. Please try again.',
                duration: 4,
            });
        }
    };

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
                                title="Products" 
                                infoContent={ProductsInfo}
                                className="framework-title"
                            />
                            <button
                                className="add-button"
                                onClick={handleExportToPdf}
                                disabled={loading || products.length === 0}
                                style={{ fontSize: '14px', padding: '8px 16px' }}
                            >
                                Export to PDF
                            </button>
                        </div>
                        <Table
                            columns={ProductsGridColumns()}
                            dataSource={products}
                            onChange={handleTableChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {
                                return {
                                    onClick: () => {
                                        console.log(record);
                                        // Set selected product
                                        setSelectedProduct(record.id);
                                        // Populate form fields
                                        setProductName(record.product_name);
                                        setProductVersion(record.product_version);
                                        setJustification(record.justification);
                                        setLicense(record.license_model);
                                        setDescription(record.description);
                                        setSbom(record.sbom || '');
                                        setStatusId(record.product_status_id);
                                        setOperatorId(record.economic_operator_id);
                                        setProductTypeId(record.product_type_id);
                                        setCriticalityId(record.criticality ? getCombinedValueForCriticalityValue(record.criticality) : undefined);
                                    },
                                    style: { cursor: 'pointer'}
                                };
                            }}
                            rowKey="id"
                        />
                    </div>
                    <InfoTitle 
                        title="Product Registration" 
                        infoContent={ProductsInfo}
                        className="page-title"
                    />
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}
                    <div className='standard-item-row-container'>
                        <input
                            type="text"
                            className="standard-input"
                            placeholder="Product Name"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                        />
                        <input
                            type="text"
                            className="standard-input"
                            placeholder="Product Version"
                            value={productVersion}
                            onChange={(e) => setProductVersion(e.target.value)}
                        />
                        <input
                            type="text"
                            className="standard-input"
                            placeholder="Justification"
                            value={justification}
                            onChange={(e) => setJustification(e.target.value)}
                        />
                        <input
                            type="text"
                            className="standard-input"
                            placeholder="License"
                            value={license}
                            onChange={(e) => setLicense(e.target.value)}
                        />
                        <input
                            type="text"
                            className="standard-input"
                            placeholder="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Status"
                            onChange={(value) => setStatusId(value)}
                            options={statusOptions}
                            filterOption={filterOption}
                            value={statusId}
                            loading={loading}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Economic Operator"
                            onChange={(value) => setOperatorId(value)}
                            options={operatorOptions}
                            filterOption={filterOption}
                            value={operatorId}
                            loading={loading}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Type of Product"
                            onChange={(value) => setProductTypeId(value)}
                            options={typeOptions}
                            filterOption={filterOption}
                            value={productTypeId}
                            loading={loading}
                        />
                        <Select
                            showSearch
                            className='standard-dropdown'
                            placeholder="Criticality"
                            options={criticalityOptions}
                            onChange={(value) => setCriticalityId(value)}
                            value={criticalityId}
                            filterOption={filterCriticalityOption}
                            loading={loading}
                            style={{ width: '1200px', minWidth: '300px' }}
                        />
                    </div>
                    <div className='standard-item-row-container'>
                        <textarea
                            className="standard-input"
                            placeholder="SBOM (Software Bill of Materials)"
                            value={sbom}
                            onChange={(e) => setSbom(e.target.value)}
                            style={{ width: '100%', height: '300px', resize: 'none' }}
                        />
                    </div>
                    <div className='simple-item-row-container'>
                        <button
                            className="add-button"
                            onClick={handleSave}
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : selectedProduct ? 'Update' : 'Save'}
                        </button>
                        <button
                            className="add-button"
                            style={{marginLeft:'5px'}}
                            onClick={handleClear}
                            disabled={loading}
                        >
                            Clear
                        </button>
                        <button
                            className="delete-button"
                            style={{marginLeft:'5px'}}
                            onClick={handleDelete}
                            disabled={loading || !selectedProduct}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductRegistrationPage;
