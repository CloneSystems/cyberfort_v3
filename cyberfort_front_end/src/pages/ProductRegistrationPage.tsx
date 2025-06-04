import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Table, notification} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import useProductStore from "../store/useProductStore.ts";
import {useEffect, useState} from "react";
import {ProductsGridColumns, onProductsTableChange} from "../constants/ProductsGridColumns.tsx";

const ProductRegistrationPage = () => {
    // Store access
    const {
        products,
        productStatuses,
        economicOperators,
        productTypes,
        fetchProducts,
        fetchProductStatuses,
        fetchEconomicOperators,
        fetchProductTypes,
        createProduct,
        updateProduct,
        deleteProduct,
        loading
    } = useProductStore();

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    // Selected product state
    const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

    // Form state
    const [productName, setProductName] = useState('');
    const [productVersion, setProductVersion] = useState('');
    const [justification, setJustification] = useState('');
    const [license, setLicense] = useState('');
    const [description, setDescription] = useState('');
    const [statusId, setStatusId] = useState<string | undefined>(undefined);
    const [operatorId, setOperatorId] = useState<string | undefined>(undefined);
    const [productTypeId, setProductTypeId] = useState<string | undefined>(undefined);
    const [criticalityIds, setCriticalityIds] = useState<string[]>([]);

    // Fetch dropdown options and products on component mount
    useEffect(() => {
        const fetchData = async () => {
            await fetchProductStatuses();
            await fetchEconomicOperators();
            await fetchProductTypes();
            await fetchProducts();
        };
        fetchData();
    }, [fetchProductStatuses, fetchEconomicOperators, fetchProductTypes, fetchProducts]);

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

        if (isUpdate && selectedProduct) {
            // Update existing product
            success = await updateProduct(
                selectedProduct,
                productName,
                productVersion,
                justification,
                license,
                description,
                statusId,
                operatorId,
                productTypeId
            );
        } else {
            // Create new product
            success = await createProduct(
                productName,
                productVersion,
                justification,
                license,
                description,
                statusId,
                operatorId,
                productTypeId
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
        setStatusId(undefined);
        setOperatorId(undefined);
        setProductTypeId(undefined);
        setCriticalityIds([]);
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

    // Criticality options (example)
    const criticalityOptions = [
        {
            label: <span>Annex I - Class II</span>,
            title: 'manager',
            options: [
                { label: <span>bullet A</span>, value: '1' },
                { label: <span>bullet B</span>, value: '2' },
            ]
        },
        {
            label: <span>Annex IV - Class I</span>,
            title: 'engineer',
            options: [
                { label: <span>bullet C</span>, value: '3' },
                { label: <span>bullet D</span>, value: '4' },
            ]
        }
    ];

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                        <h1 className="framework-title">Products</h1>
                        <Table
                            columns={ProductsGridColumns()}
                            dataSource={products}
                            onChange={onProductsTableChange}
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
                                        setStatusId(record.product_status_id);
                                        setOperatorId(record.economic_operator_id);
                                        setProductTypeId(record.product_type_id);
                                    },
                                    style: { cursor: 'pointer'}
                                };
                            }}
                            rowKey="id"
                        />
                    </div>
                    <h3 className={'page-title'}>Product Registration</h3>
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
                            mode="multiple"
                            className='standard-dropdown'
                            placeholder="Criticality"
                            options={criticalityOptions}
                            onChange={(values) => setCriticalityIds(values)}
                            value={criticalityIds}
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
