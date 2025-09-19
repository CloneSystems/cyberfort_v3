// src/store/useFrameworksStore.ts
import { create } from 'zustand';
import useAuthStore from './useAuthStore';
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

// Framework interface
export interface Framework {
    id: string;
    name: string;
    description: string;
    organisation_domain?: string;
}

// Framework template interface
export interface FrameworkTemplate {
    id: string;
    name: string;
    description: string;
}

interface FrameworksStore {
    frameworks: Framework[];
    selectedFramework: Framework | null;
    clonableFrameworks: Framework[];
    frameworkTemplates: FrameworkTemplate[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchFrameworks: () => Promise<void>;
    fetchClonableFrameworks: () => Promise<void>;
    fetchFrameworkTemplates: () => Promise<void>;
    getFramework: (id: string) => Promise<void>;
    createFramework: (name: string, description: string, forceCreate?: boolean) => Promise<{ success: boolean; error?: string }>;
    updateFramework: (framework: Framework) => Promise<boolean>;
    deleteFramework: (id: string) => Promise<boolean>;
    cloneFrameworks: (frameworkIds: string[], customName?: string, targetOrganizationId?: string) => Promise<boolean>;
    seedFrameworkTemplate: (templateId: string) => Promise<boolean>;
    setSelectedFramework: (framework: Framework | null) => void;
}

const useFrameworksStore = create<FrameworksStore>((set) => ({
    frameworks: [],
    selectedFramework: null,
    clonableFrameworks: [],
    frameworkTemplates: [],
    loading: false,
    error: null,

    fetchFrameworks: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch frameworks');
            }

            const data = await response.json();
            set({
                frameworks: data,
                loading: false
            });
        } catch (error) {
            console.error('Error fetching frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch frameworks',
                loading: false
            });
        }
    },

    getFramework: async (id: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/${id}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch framework');
            }

            const data = await response.json();
            set({
                selectedFramework: data,
                loading: false
            });
        } catch (error) {
            console.error('Error fetching framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch framework',
                loading: false
            });
        }
    },

    createFramework: async (name: string, description?: string, forceCreate: boolean = false) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: JSON.stringify({ name, description, force_create: forceCreate })
            });

            if (!response.ok) {
                if (response.status === 400) {
                    const errorData = await response.json();
                    set({
                        error: errorData.detail || 'Framework name already exists',
                        loading: false
                    });
                    return { success: false, error: errorData.detail || 'Framework name already exists' };
                }
                set({
                    error: 'Failed to create framework',
                    loading: false
                });
                return { success: false, error: 'Failed to create framework' };
            }

            const newFramework = await response.json();
            set(state => ({
                frameworks: [...state.frameworks, newFramework],
                loading: false
            }));
            return { success: true };
        } catch (error) {
            // console.error('Error creating framework:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to create framework';
            set({
                error: errorMessage,
                loading: false
            });
            return { success: false, error: errorMessage };
        }
    },

    updateFramework: async (framework: Framework) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/${framework.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: JSON.stringify(framework)
            });

            if (!response.ok) {
                throw new Error('Failed to update framework');
            }

            const updatedFramework = await response.json();
            set(state => ({
                frameworks: state.frameworks.map(fw =>
                    fw.id === updatedFramework.id ? updatedFramework : fw
                ),
                selectedFramework: updatedFramework,
                loading: false
            }));
            return true;
        } catch (error) {
            console.error('Error updating framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to update framework',
                loading: false
            });
            return false;
        }
    },

    deleteFramework: async (id: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/${id}`, {
                method: 'DELETE',
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete framework');
            }

            set(state => ({
                frameworks: state.frameworks.filter(framework => framework.id !== id),
                selectedFramework: state.selectedFramework?.id === id ? null : state.selectedFramework,
                loading: false
            }));
            return true;
        } catch (error) {
            console.error('Error deleting framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to delete framework',
                loading: false
            });
            return false;
        }
    },

    setSelectedFramework: (framework) => {
        set({ selectedFramework: framework });
    },

    fetchClonableFrameworks: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/all-for-cloning`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch clonable frameworks');
            }

            const data = await response.json();
            set({
                clonableFrameworks: data,
                loading: false
            });
        } catch (error) {
            console.error('Error fetching clonable frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch clonable frameworks',
                loading: false
            });
        }
    },

    cloneFrameworks: async (frameworkIds: string[], customName?: string, targetOrganizationId?: string) => {
        set({ loading: true, error: null });
        try {
            const requestBody: any = { framework_ids: frameworkIds };
            if (customName && customName.trim() !== '') {
                requestBody.custom_name = customName.trim();
            }
            if (targetOrganizationId && targetOrganizationId.trim() !== '') {
                requestBody.target_organization_id = targetOrganizationId.trim();
            }

            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/clone`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                return false;
            }

            const clonedFrameworks = await response.json();
            set(state => ({
                frameworks: [...state.frameworks, ...clonedFrameworks],
                loading: false
            }));
            return true;
        } catch (error) {
            console.error('Error cloning frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to clone frameworks',
                loading: false
            });
            return false;
        }
    },

    fetchFrameworkTemplates: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/templates`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch framework templates');
            }

            const data = await response.json();
            set({
                frameworkTemplates: data,
                loading: false
            });
        } catch (error) {
            console.error('Error fetching framework templates:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch framework templates',
                loading: false
            });
        }
    },

    seedFrameworkTemplate: async (templateId: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks/seed-template?template_id=${encodeURIComponent(templateId)}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                // Handle different HTTP status codes properly
                if (response.status === 400) {
                    // Framework already exists case
                    const errorData = await response.json();
                    set({
                        error: errorData.detail || 'This framework template already exists in your organization and cannot be seeded again.',
                        loading: false
                    });
                    return false;
                } else if (response.status === 500) {
                    // Server error during seeding
                    const errorData = await response.json();
                    set({
                        error: errorData.detail || 'Server error occurred while seeding framework template. Please try again.',
                        loading: false
                    });
                    return false;
                } else {
                    // Other HTTP errors
                    set({
                        error: `Failed to seed framework template. HTTP ${response.status}`,
                        loading: false
                    });
                    return false;
                }
            }

            // Success case - framework seeded successfully
            const newFramework = await response.json();
            set(state => ({
                frameworks: [...state.frameworks, newFramework],
                loading: false
            }));
            return true;
        } catch (error) {
            // Network or parsing errors
            console.error('Error seeding framework template:', error);
            set({
                error: error instanceof Error ? error.message : 'Network error occurred while seeding framework template. Please check your connection and try again.',
                loading: false
            });
            return false;
        }
    }
}));

export default useFrameworksStore;
