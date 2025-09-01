import {create} from "zustand";
import useAuthStore from "./useAuthStore.ts";
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

// Interfaces based on Python models
export interface PolicyStatus {
    id: string;
    status: string; // Draft, Review, Ready for Approval, Approved
}

export interface Policy {
    id: string;
    title: string;
    owner: string | null;
    status_id: string;
    body: string | null;
    company_name: string | null;
    organisation_id?: string;
    created_at: string;
    // Additional fields for UI display
    status?: string;
    organisation_name?: string;
    frameworks?: string[];
    objectives?: string[];
    chapters?: string[];
}

export interface Framework {
    id: string;
    name: string;
    description: string;
    organisation_id: string;
    created_at: string;
    updated_at: string;
}

export interface Objective {
    id: string;
    title: string;
    body: string | null;
    chapter_id: string;
    requirement_description: string | null;
    objective_utilities: string | null;
    created_at: string;
    updated_at: string;
    // Additional field for UI display
    chapter_name?: string;
}

export interface PolicyFramework {
    policy_id: string;
    framework_id: string;
}

export interface PolicyObjective {
    policy_id: string;
    objective_id: string;
    order: number;
}

export interface PolicyFile {
    filename: string;
    size: number;
    modified: number;
}

export interface PolicyFilePreview {
    filename: string;
    html_content: string;
    conversion_messages: string[];
}

export interface PolicyStore {
    // Variables
    policies: Policy[];
    policyStatuses: PolicyStatus[];
    frameworks: Framework[];
    objectives: Objective[];
    policyFrameworks: PolicyFramework[];
    policyObjectives: PolicyObjective[];
    policyFiles: PolicyFile[];
    selectedFilePreview: PolicyFilePreview | null;
    loading: boolean;
    error: string | null;

    // Functions
    fetchPolicies: () => Promise<boolean>;
    fetchPolicyStatuses: () => Promise<boolean>;
    fetchFrameworks: () => Promise<boolean>;
    fetchObjectives: () => Promise<boolean>;
    fetchObjectivesByFrameworks: (frameworkIds: string[]) => Promise<boolean>;
    fetchPolicyFrameworks: () => Promise<boolean>;
    fetchPolicyObjectives: () => Promise<boolean>;

    createPolicy: (
        title: string,
        owner: string | null,
        status_id: string,
        body: string | null,
        framework_ids?: string[],
        objective_ids?: Array<{id: string, order: number}>,
        company_name?: string
    ) => Promise<boolean>;

    updatePolicy: (
        id: string,
        title: string,
        owner: string | null,
        status_id: string,
        body: string | null,
        framework_ids?: string[],
        objective_ids?: Array<{id: string, order: number}>,
        company_name?: string
    ) => Promise<boolean>;

    deletePolicy: (id: string) => Promise<boolean>;

    // Policy Framework relationship management
    addFrameworkToPolicy: (policy_id: string, framework_id: string) => Promise<boolean>;
    removeFrameworkFromPolicy: (policy_id: string, framework_id: string) => Promise<boolean>;

    // Policy Objective relationship management
    addObjectiveToPolicy: (policy_id: string, objective_id: string, order: number) => Promise<boolean>;
    updateObjectiveOrder: (policy_id: string, objective_id: string, order: number) => Promise<boolean>;
    removeObjectiveFromPolicy: (policy_id: string, objective_id: string) => Promise<boolean>;

    // Policy File management
    fetchPolicyFiles: () => Promise<boolean>;
    fetchPolicyFilePreview: (filename: string) => Promise<boolean>;
    clearFilePreview: () => void;
}

const usePolicyStore = create<PolicyStore>(set => ({
    // Variables
    policies: [],
    policyStatuses: [],
    frameworks: [],
    objectives: [],
    policyFrameworks: [],
    policyObjectives: [],
    policyFiles: [],
    selectedFilePreview: null,
    loading: false,
    error: null,

    // Fetch all policies
    fetchPolicies: async () => {
        set({loading: true, error: null});
        try {
            // Fetch policies
            const policiesResponse = await fetch(`${cyberfort_back_end_rest_api}/policies`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!policiesResponse.ok) {
                return false;
            }
            const policiesData = await policiesResponse.json();

            // Fetch frameworks and policy-framework relationships
            await usePolicyStore.getState().fetchFrameworks();
            await usePolicyStore.getState().fetchPolicyFrameworks();

            // Fetch objectives and policy-objective relationships
            await usePolicyStore.getState().fetchObjectives();
            await usePolicyStore.getState().fetchPolicyObjectives();

            // Get the current state
            const state = usePolicyStore.getState();

            // Merge policy data with frameworks and objectives
            const policiesWithRelations = policiesData.map((policy: Policy) => {
                // Find related frameworks
                const relatedFrameworkIds = state.policyFrameworks
                    .filter(pf => pf.policy_id === policy.id)
                    .map(pf => pf.framework_id);

                const relatedFrameworks = state.frameworks
                    .filter(framework => relatedFrameworkIds.includes(framework.id))
                    .map(framework => framework.name);

                // Find related objectives
                const relatedObjectiveIds = state.policyObjectives
                    .filter(po => po.policy_id === policy.id)
                    .map(po => po.objective_id);

                const relatedObjectives = state.objectives
                    .filter(objective => relatedObjectiveIds.includes(objective.id))
                    .map(objective => objective.title);

                // Find related chapters from objectives
                const relatedChapters = [...new Set(state.objectives
                    .filter(objective => relatedObjectiveIds.includes(objective.id))
                    .map(objective => objective.chapter_name)
                    .filter(Boolean))];

                // Return policy with added frameworks, objectives, and chapters
                return {
                    ...policy,
                    frameworks: relatedFrameworks,
                    objectives: relatedObjectives,
                    chapters: relatedChapters
                };
            });

            console.log('Policies with relations:', policiesWithRelations);
            set({policies: policiesWithRelations, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching policies:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch policies',
                loading: false
            });
            return false;
        }
    },

    // Fetch all policy statuses
    fetchPolicyStatuses: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/statuses`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({policyStatuses: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching policy statuses:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch policy statuses',
                loading: false
            });
            return false;
        }
    },

    // Fetch all frameworks
    fetchFrameworks: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({frameworks: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch frameworks',
                loading: false
            });
            return false;
        }
    },

    // Fetch all objectives
    fetchObjectives: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/get_all_objectives`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({objectives: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching objectives:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch objectives',
                loading: false
            });
            return false;
        }
    },

    // Fetch objectives by framework IDs
    fetchObjectivesByFrameworks: async (frameworkIds: string[]) => {
        set({loading: true, error: null});
        try {
            if (frameworkIds.length === 0) {
                set({objectives: [], loading: false});
                return true;
            }
            
            const frameworkIdsParam = frameworkIds.join(',');
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/by_frameworks?framework_ids=${frameworkIdsParam}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log('Objectives by frameworks:', data);
            set({objectives: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching objectives by frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch objectives by frameworks',
                loading: false
            });
            return false;
        }
    },

    // Fetch policy-framework relationships
    fetchPolicyFrameworks: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/frameworks`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({policyFrameworks: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching policy frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch policy frameworks',
                loading: false
            });
            return false;
        }
    },

    // Fetch policy-objective relationships
    fetchPolicyObjectives: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/objectives`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({policyObjectives: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching policy objectives:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch policy objectives',
                loading: false
            });
            return false;
        }
    },

    // Create a new policy
    createPolicy: async (
        title: string,
        owner: string | null,
        status_id: string,
        body: string | null,
        framework_ids?: string[],
        objective_ids?: Array<{id: string, order: number}>,
        company_name?: string
    ) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            title,
            owner,
            status_id,
            body,
            framework_ids,
            objective_ids,
            company_name
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies`, {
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

            const newPolicy = await response.json();
            set(state => ({policies: [...state.policies, newPolicy], loading: false}));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to create policy',
                loading: false
            });
            return false;
        }
    },

    // Update an existing policy
    updatePolicy: async (
        id: string,
        title: string,
        owner: string | null,
        status_id: string,
        body: string | null,
        framework_ids?: string[],
        objective_ids?: Array<{id: string, order: number}>,
        company_name?: string
    ) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            id,
            title,
            owner,
            status_id,
            body,
            framework_ids,
            objective_ids,
            company_name
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/${id}`, {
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

            const updatedPolicy = await response.json();
            set(state => ({
                policies: state.policies.map(policy => policy.id === id ? updatedPolicy : policy),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to update policy',
                loading: false
            });
            return false;
        }
    },

    // Delete a policy
    deletePolicy: async (id: string) => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/${id}`, {
                method: 'DELETE',
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                return false;
            }

            set(state => ({
                policies: state.policies.filter(policy => policy.id !== id),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to delete policy',
                loading: false
            });
            return false;
        }
    },

    // Add a framework to a policy
    addFrameworkToPolicy: async (policy_id: string, framework_id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            policy_id,
            framework_id
        });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/add_framework`, {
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

            const newPolicyFramework = await response.json();
            set(state => ({
                policyFrameworks: [...state.policyFrameworks, newPolicyFramework],
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to add framework to policy',
                loading: false
            });
            return false;
        }
    },

    // Remove a framework from a policy
    removeFrameworkFromPolicy: async (policy_id: string, framework_id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            policy_id,
            framework_id
        });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/remove_framework`, {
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

            set(state => ({
                policyFrameworks: state.policyFrameworks.filter(
                    pf => !(pf.policy_id === policy_id && pf.framework_id === framework_id)
                ),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to remove framework from policy',
                loading: false
            });
            return false;
        }
    },

    // Add an objective to a policy
    addObjectiveToPolicy: async (policy_id: string, objective_id: string, order: number) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            policy_id,
            objective_id,
            order
        });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/add_objective`, {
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

            const newPolicyObjective = await response.json();
            set(state => ({
                policyObjectives: [...state.policyObjectives, newPolicyObjective],
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to add objective to policy',
                loading: false
            });
            return false;
        }
    },

    // Update the order of an objective in a policy
    updateObjectiveOrder: async (policy_id: string, objective_id: string, order: number) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            policy_id,
            objective_id,
            order
        });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/update_objective_order`, {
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

            const updatedPolicyObjective = await response.json();
            set(state => ({
                policyObjectives: state.policyObjectives.map(
                    po => (po.policy_id === policy_id && po.objective_id === objective_id)
                        ? updatedPolicyObjective
                        : po
                ),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to update objective order',
                loading: false
            });
            return false;
        }
    },

    // Remove an objective from a policy
    removeObjectiveFromPolicy: async (policy_id: string, objective_id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            policy_id,
            objective_id
        });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/remove_objective`, {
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

            set(state => ({
                policyObjectives: state.policyObjectives.filter(
                    po => !(po.policy_id === policy_id && po.objective_id === objective_id)
                ),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to remove objective from policy',
                loading: false
            });
            return false;
        }
    },

    // Fetch policy files from backend
    fetchPolicyFiles: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/files`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log('Policy files:', data);
            set({policyFiles: data.files || [], loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching policy files:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch policy files',
                loading: false
            });
            return false;
        }
    },

    // Fetch policy file preview
    fetchPolicyFilePreview: async (filename: string) => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/policies/files/${encodeURIComponent(filename)}/preview`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log('Policy file preview:', data);
            set({selectedFilePreview: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching policy file preview:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch policy file preview',
                loading: false
            });
            return false;
        }
    },

    // Clear file preview
    clearFilePreview: () => {
        set({selectedFilePreview: null});
    }
}));

export default usePolicyStore;
