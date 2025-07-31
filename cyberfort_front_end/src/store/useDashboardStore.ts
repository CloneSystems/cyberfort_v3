import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

export interface Framework {
    id: string;
    name: string;
    description: string;
}

export interface Assessment {
    id: string;
    name: string;
    framework: string;
    framework_id: string;
    user: string;
    user_id: string;
    assessment_type: string;
    completed: boolean;
    progress: number;
    status: string;
    organisation: string;
}

export interface DashboardMetrics {
    totalAssessments: number;
    completedAssessments: number;
    complianceFrameworks: number;
}

export interface PieChartData {
    inProgress: number;
    completed: number;
}

export interface UseDashboardStore {
    // variables
    metrics: DashboardMetrics;
    pieChartData: PieChartData;
    frameworks: Framework[];
    assessments: Assessment[];
    loading: boolean;
    error: string | null;

    // functions
    fetchDashboardMetrics: () => Promise<boolean>;
    fetchPieChartData: () => Promise<boolean>;
    fetchFrameworks: () => Promise<boolean>;
    fetchAssessments: () => Promise<boolean>;
}

const useDashboardStore = create<UseDashboardStore>(set => ({
    // variables
    metrics: {
        totalAssessments: 0,
        completedAssessments: 0,
        complianceFrameworks: 0
    },
    pieChartData: {
        inProgress: 0,
        completed: 0
    },
    frameworks: [],
    assessments: [],
    loading: false,
    error: null,

    fetchDashboardMetrics: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/dashboard/metrics`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            set({ metrics: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error fetching dashboard metrics:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch dashboard metrics',
                loading: false
            });
            return false;
        }
    },

    fetchPieChartData: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/dashboard/pie-chart-data`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            set({ pieChartData: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error fetching pie chart data:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch pie chart data',
                loading: false
            });
            return false;
        }
    },

    fetchFrameworks: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/dashboard/frameworks`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            set({ frameworks: data, loading: false });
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

    fetchAssessments: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/dashboard/assessments`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            // Map the backend data to include status field and use progress from backend
            const mappedData = data.map((assessment: any) => ({
                ...assessment,
                status: assessment.completed ? 'Completed' : 'In Progress'
            }));
            set({ assessments: mappedData, loading: false });
            return true;
        } catch (error) {
            console.error('Error fetching assessments:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch assessments',
                loading: false
            });
            return false;
        }
    }
}));

export default useDashboardStore;
