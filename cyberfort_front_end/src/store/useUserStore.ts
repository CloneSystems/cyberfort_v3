import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";

export interface Organisation{
    id: string | null;
    name: string;
    domain: string;
    logo: string;
}

export interface User {
    id: string;
    email: string;
    role: string;
    is_active: boolean;
    organisation: string;
    organisationLogo: string | undefined;
}

export interface UseUserStore {
    //variables
    organisations: Organisation[];
    // currentOrg: Organisation;
    current_user: User;
    users: User[];
    loading: boolean;
    error: string | null;
    //functions
    fetchCurrentUser: () => Promise<boolean>;
    fetchUsers: () => Promise<boolean>;
    fetchOrganisations: () => Promise<boolean>;
    createOrUpdateOrganisation: (name:string, domain:string, logo:string, id: string | null) => Promise<boolean>;
}

const useUserStore = create<UseUserStore>(set => ({
    //variables
    organisations: [],
    // currentOrg: {} as Organisation,
    current_user: {} as User,
    users: [],
    loading: false,
    error: null,

    fetchCurrentUser: async () => {
        set({ loading: true, error: null });
        const payload = JSON.stringify({...useAuthStore.getState().user})
        console.log('Request payload:', payload);
        console.log(useAuthStore.getState().getAuthHeader())
        try{
            const response = await fetch('http://localhost:8000/users/get_current_user_by_email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });
            if (!response.ok) {
                return false
            }
            const data = await response.json();
            set({current_user: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching user:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch user',
                loading: false
            });
            return false;
        }
    },

    fetchUsers: async () => {
        set({ loading: true, error: null });
        try{
            const response = await fetch('http://localhost:8000/users', {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false
            }
            const data = await response.json();
            console.log(data);
            set({users: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching users:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch users',
                loading: false
            });
            return false;
        }
    },

    fetchOrganisations: async () => {
        set({ loading: true, error: null });
        try{
            const response = await fetch('http://localhost:8000/users/get_all_organisations', {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false
            }
            const data = await response.json();
            // console.log(data);
            set({organisations: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching users:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch Organisations',
                loading: false
            });
            return false;
        }
    },

    createOrUpdateOrganisation: async (name:string, domain:string, logo:string, id:string | null) => {
        set({loading:true, error: null});
        const payload = JSON.stringify({name: name, domain: domain, logo: logo, id: id});
        console.log('Request payload:', payload);
        try{
            const response = await fetch('http://localhost:8000/users/create_organisation',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if(!response.ok){
                return false;
            }

            const newOrg = await response.json();
            set(state => ({
                organisations: id ? state.organisations.map(org => org.id === id ? newOrg : org) : [...state.organisations, newOrg],
                loading: false
            }));
            return true;
        }catch (error){
            set({
                error: error instanceof Error ? error.message : 'Failed to create Οrganisation',
                loading: false
            });
            return false;
        }
    },

}));

export default useUserStore;
