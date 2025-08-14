import {create} from "zustand";
import useAuthStore from "./useAuthStore.ts";
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

// Interfaces based on Python models
export interface ProductStatus {
    id: string;
    status: string; // Live, Testing
}

export interface EconomicOperator {
    id: string;
    name: string; // Manufacturer, Importer, Distributor
}

export interface ProductType {
    id: string;
    name: string; // Hardware, Software
}

export interface CriticalityOption {
    id: string;
    criticality_id: string;
    value: string;
    created_at: string;
    updated_at: string;
}

export interface Criticality {
    id: string;
    label: string;
    options: CriticalityOption[];
    created_at: string;
    updated_at: string;
}

export interface Product {
    id: string;
    product_name: string;
    product_version: string;
    justification: string;
    license_model: string;
    description: string;
    sbom?: string; // Software Bill of Materials
    product_status_id: string;
    economic_operator_id: string;
    product_type_id: string;
    criticality_id?: string;
    organisation_id?: string;
    created_at: string;
    updated_at: string;
    // Additional fields for UI display
    product_status?: string;
    economic_operator?: string;
    product_type?: string;
    criticality?: string;
    organisation_name?: string;
}

export interface ProductStore {
    // Variables
    products: Product[];
    productStatuses: ProductStatus[];
    economicOperators: EconomicOperator[];
    productTypes: ProductType[];
    criticalities: Criticality[];
    loading: boolean;
    error: string | null;

    // Functions
    fetchProducts: () => Promise<boolean>;
    fetchProductStatuses: () => Promise<boolean>;
    fetchEconomicOperators: () => Promise<boolean>;
    fetchProductTypes: () => Promise<boolean>;
    fetchCriticalities: () => Promise<boolean>;
    createProduct: (
        product_name: string,
        product_version: string,
        justification: string,
        license_model: string,
        description: string,
        sbom: string,
        product_status_id: string,
        economic_operator_id: string,
        product_type_id: string,
        criticality_id?: string,
        criticality_value?: string
    ) => Promise<boolean>;
    updateProduct: (
        id: string,
        product_name: string,
        product_version: string,
        justification: string,
        license_model: string,
        description: string,
        sbom: string,
        product_status_id: string,
        economic_operator_id: string,
        product_type_id: string,
        criticality_id?: string,
        criticality_value?: string
    ) => Promise<boolean>;
    deleteProduct: (id: string) => Promise<boolean>;
}

const useProductStore = create<ProductStore>(set => ({
    // Variables
    products: [],
    productStatuses: [],
    economicOperators: [],
    productTypes: [],
    criticalities: [],
    loading: false,
    error: null,

    // Fetch all products
    fetchProducts: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({products: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching products:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch products',
                loading: false
            });
            return false;
        }
    },

    // Fetch all product statuses
    fetchProductStatuses: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products/statuses`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({productStatuses: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching product statuses:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch product statuses',
                loading: false
            });
            return false;
        }
    },

    // Fetch all economic operators
    fetchEconomicOperators: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products/economic-operators`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({economicOperators: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching economic operators:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch economic operators',
                loading: false
            });
            return false;
        }
    },

    // Fetch all product types
    fetchProductTypes: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products/types`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({productTypes: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching product types:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch product types',
                loading: false
            });
            return false;
        }
    },

    // Fetch all criticalities
    fetchCriticalities: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products/criticalities`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({criticalities: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching criticalities:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch criticalities',
                loading: false
            });
            return false;
        }
    },

    // Create a new product
    createProduct: async (
        product_name: string,
        product_version: string,
        justification: string,
        license_model: string,
        description: string,
        sbom: string,
        product_status_id: string,
        economic_operator_id: string,
        product_type_id: string,
        criticality_id?: string,
        criticality_value?: string
    ) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            product_name,
            product_version,
            justification,
            license_model,
            description,
            sbom,
            product_status_id,
            economic_operator_id,
            product_type_id,
            criticality_id,
            criticality_value
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            const newProduct = await response.json();
            set(state => ({products: [...state.products, newProduct], loading: false}));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to create product',
                loading: false
            });
            return false;
        }
    },

    // Update an existing product
    updateProduct: async (
        id: string,
        product_name: string,
        product_version: string,
        justification: string,
        license_model: string,
        description: string,
        sbom: string,
        product_status_id: string,
        economic_operator_id: string,
        product_type_id: string,
        criticality_id?: string,
        criticality_value?: string
    ) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            id,
            product_name,
            product_version,
            justification,
            license_model,
            description,
            sbom,
            product_status_id,
            economic_operator_id,
            product_type_id,
            criticality_id,
            criticality_value
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            const updatedProduct = await response.json();
            set(state => ({
                products: state.products.map(product => product.id === id ? updatedProduct : product),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to update product',
                loading: false
            });
            return false;
        }
    },

    // Delete a product
    deleteProduct: async (id: string) => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/products/${id}`, {
                method: 'DELETE',
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                return false;
            }

            set(state => ({
                products: state.products.filter(product => product.id !== id),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to delete product',
                loading: false
            });
            return false;
        }
    }
}));

export default useProductStore;
