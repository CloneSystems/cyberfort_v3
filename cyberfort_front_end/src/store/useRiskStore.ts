import {create} from "zustand";
import useAuthStore from "./useAuthStore.ts";
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

// Interfaces based on Python models
export interface ProductType {
    id: string;
    name: string; // Hardware, Software
}

export interface RiskCategory {
    id: string;
    product_type_id: string;
    risk_category_name: string;
    risk_category_description: string;
    risk_potential_impact: string;
    risk_control: string;
}

export interface RiskSeverity {
    id: string;
    risk_severity_name: string; // Low, Medium, High, Critical
}

export interface RiskStatus {
    id: string;
    risk_status_name: string; // Reduce, Avoid, Transfer, Share, Accept, Remediated
}

export interface Risk {
    id: string;
    product_type_id: string;
    risk_category_name: string;
    risk_category_description: string;
    risk_potential_impact: string;
    risk_control: string;
    likelihood: string;
    residual_risk: string;
    risk_severity_id: string;
    risk_status_id: string;
    organisation_id?: string;
    created_at: string;
    updated_at: string;
    // Additional fields for UI display
    product_type?: string;
    risk_severity?: string;
    risk_status?: string;
    organisation_name?: string;
}

export interface RiskStore {
    // Variables
    risks: Risk[];
    productTypes: ProductType[];
    riskCategories: RiskCategory[];
    riskSeverities: RiskSeverity[];
    riskStatuses: RiskStatus[];
    error: string | null;

    // Functions
    fetchRisks: () => Promise<boolean>;
    fetchProductTypes: () => Promise<boolean>;
    fetchRiskCategories: () => Promise<boolean>;
    fetchRiskSeverities: () => Promise<boolean>;
    fetchRiskStatuses: () => Promise<boolean>;
    createRisk: (
        product_type_id: string,
        risk_category_name: string,
        risk_category_description: string,
        risk_potential_impact: string,
        risk_control: string,
        likelihood: string,
        residual_risk: string,
        risk_severity_id: string,
        risk_status_id: string
    ) => Promise<boolean>;
    updateRisk: (
        id: string,
        product_type_id: string,
        risk_category_name: string,
        risk_category_description: string,
        risk_potential_impact: string,
        risk_control: string,
        likelihood: string,
        residual_risk: string,
        risk_severity_id: string,
        risk_status_id: string
    ) => Promise<boolean>;
    deleteRisk: (id: string) => Promise<boolean>;
}

const useRiskStore = create<RiskStore>(set => ({
    // Variables
    risks: [],
    productTypes: [],
    riskCategories: [],
    riskSeverities: [],
    riskStatuses: [],
    error: null,

    // Fetch all risks
    fetchRisks: async () => {
        set({error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({risks: data});
            return true;
        } catch (error) {
            console.error('Error fetching risks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch risks'
            });
            return false;
        }
    },

    // Fetch all product types
    fetchProductTypes: async () => {
        set({error: null});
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
            set({productTypes: data});
            return true;
        } catch (error) {
            console.error('Error fetching product types:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch product types'
            });
            return false;
        }
    },

    // Fetch all risk categories
    fetchRiskCategories: async () => {
        set({error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks/categories`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({riskCategories: data});
            return true;
        } catch (error) {
            console.error('Error fetching risk categories:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch risk categories'
            });
            return false;
        }
    },

    // Fetch all risk severities
    fetchRiskSeverities: async () => {
        set({error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks/severities`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({riskSeverities: data});
            return true;
        } catch (error) {
            console.error('Error fetching risk severities:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch risk severities'
            });
            return false;
        }
    },

    // Fetch all risk statuses
    fetchRiskStatuses: async () => {
        set({error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks/statuses`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({riskStatuses: data});
            return true;
        } catch (error) {
            console.error('Error fetching risk statuses:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch risk statuses'
            });
            return false;
        }
    },

    // Create a new risk
    createRisk: async (
        product_type_id: string,
        risk_category_name: string,
        risk_category_description: string,
        risk_potential_impact: string,
        risk_control: string,
        likelihood: string,
        residual_risk: string,
        risk_severity_id: string,
        risk_status_id: string
    ) => {
        set({error: null});
        const payload = JSON.stringify({
            product_type_id,
            risk_category_name,
            risk_category_description,
            risk_potential_impact,
            risk_control,
            likelihood,
            residual_risk,
            risk_severity_id,
            risk_status_id
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks`, {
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

            const newRisk = await response.json();
            set(state => ({risks: [...state.risks, newRisk]}));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to create risk'
            });
            return false;
        }
    },

    // Update an existing risk
    updateRisk: async (
        id: string,
        product_type_id: string,
        risk_category_name: string,
        risk_category_description: string,
        risk_potential_impact: string,
        risk_control: string,
        likelihood: string,
        residual_risk: string,
        risk_severity_id: string,
        risk_status_id: string
    ) => {
        set({error: null});
        const payload = JSON.stringify({
            id,
            product_type_id,
            risk_category_name,
            risk_category_description,
            risk_potential_impact,
            risk_control,
            likelihood,
            residual_risk,
            risk_severity_id,
            risk_status_id
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks/${id}`, {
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

            const updatedRisk = await response.json();
            set(state => ({
                risks: state.risks.map(risk => risk.id === id ? updatedRisk : risk)
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to update risk'
            });
            return false;
        }
    },

    // Delete a risk
    deleteRisk: async (id: string) => {
        set({error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/risks/${id}`, {
                method: 'DELETE',
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                return false;
            }

            set(state => ({
                risks: state.risks.filter(risk => risk.id !== id)
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to delete risk'
            });
            return false;
        }
    }
}));

export default useRiskStore;
