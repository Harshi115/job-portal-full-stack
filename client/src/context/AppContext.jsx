import { createContext, useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth, useUser } from '@clerk/clerk-react';
import { errorMessage } from '../utils/jobs';

axios.defaults.timeout = 12000;
export const AppContext = createContext();

export function AppContextProvider({ children }) {
    const backendUrl = (import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://job-portal-full-stack-theta.vercel.app')).trim().replace(/\/+$/, '');
    const { user, isLoaded } = useUser();
    const { getToken } = useAuth();
    const [searchFilter, setSearchFilter] = useState({ title: '', location: '' });
    const [isSearched, setIsSearched] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [jobsStatus, setJobsStatus] = useState('loading');
    const [showRecruiterLogin, setShowRecruiterLogin] = useState(false);
    const [companyToken, setCompanyToken] = useState(() => localStorage.getItem('companyToken'));
    const [companyData, setCompanyData] = useState(null);
    const [userData, setUserData] = useState(null);
    const [userApplications, setUserApplications] = useState([]);
    const [userStatus, setUserStatus] = useState('loading');
    const [savedJobs, setSavedJobs] = useState([]);
    const [savedStatus, setSavedStatus] = useState('loading');

    const fetchJobs = useCallback(async () => {
        setJobsStatus('loading');
        try {
            const { data } = await axios.get(backendUrl + '/api/jobs');
            if (!data.success || !Array.isArray(data.jobs)) throw new Error('Invalid API response');
            setJobs(data.jobs.filter(job => job && job.companyId && job.visible !== false));
            setJobsStatus('ready');
        } catch {
            setJobs([]);
            setJobsStatus('error');
        }
    }, [backendUrl]);
    const fetchCompanyData = useCallback(async () => {
        if (!companyToken) return;
        try {
            const { data } = await axios.get(backendUrl + '/api/company/company', { headers: { token: companyToken } });
            if (!data.success) throw new Error('Invalid session');
            setCompanyData(data.company);
        } catch (error) {
            if (error.response?.status === 401 || error.message === 'Invalid session') {
                localStorage.removeItem('companyToken');
                setCompanyToken(null);
                setCompanyData(null);
            } else toast.error(errorMessage(error, 'Recruiter service unavailable.'));
        }
    }, [backendUrl, companyToken]);
    const fetchUserData = useCallback(async () => {
        setUserStatus('loading');
        try {
            const token = await getToken();
            if (!token) { setUserStatus('signed-out'); return; }
            const { data } = await axios.get(backendUrl + '/api/users/user', { headers: { Authorization: 'Bearer ' + token } });
            if (!data.success) throw new Error('Profile unavailable');
            setUserData(data.user);
            setUserStatus('ready');
        } catch {
            setUserData(null);
            setUserStatus('error');
        }
    }, [backendUrl, getToken]);
    const fetchUserApplications = useCallback(async () => {
        try {
            const token = await getToken();
            if (!token) return;
            const { data } = await axios.get(backendUrl + '/api/users/applications', { headers: { Authorization: 'Bearer ' + token } });
            if (data.success) setUserApplications(data.applications.filter(item => item.jobId && item.companyId));
        } catch (error) { toast.error(errorMessage(error, 'Unable to load applications.')); }
    }, [backendUrl, getToken]);

    const fetchSavedJobs = useCallback(async () => {
        setSavedStatus('loading');
        try {
            const token=await getToken();
            if(!token){setSavedJobs([]);setSavedStatus('signed-out');return;}
            const {data}=await axios.get(backendUrl+'/api/users/saved-jobs',{headers:{Authorization:'Bearer '+token}});
            if(!data.success)throw new Error(data.message);
            setSavedJobs(data.jobs||[]);setSavedStatus('ready');
        }catch{setSavedStatus('error');}
    },[backendUrl,getToken]);
    const toggleSavedJob = useCallback(async (job,saved) => {
        const token=await getToken();
        if(!token)throw new Error('Sign in to save jobs.');
        const {data}=await axios.put(backendUrl+'/api/users/saved-jobs',{jobId:job._id,saved},{headers:{Authorization:'Bearer '+token}});
        if(!data.success)throw new Error(data.message);
        setSavedJobs(prev=>saved?[...prev.filter(j=>j._id!==job._id),job]:prev.filter(j=>j._id!==job._id));
    },[backendUrl,getToken]);

    useEffect(() => { fetchJobs(); }, [fetchJobs]);
    useEffect(() => { fetchCompanyData(); }, [fetchCompanyData]);
    useEffect(() => {
        if (!isLoaded) return;
        if (user) { fetchUserData(); fetchUserApplications(); fetchSavedJobs(); }
        else { setUserData(null); setUserApplications([]); setUserStatus('signed-out'); setSavedJobs([]);setSavedStatus('signed-out'); }
    }, [user?.id, isLoaded, fetchUserData, fetchUserApplications, fetchSavedJobs]);

    return <AppContext.Provider value={{
        searchFilter, setSearchFilter, isSearched, setIsSearched, jobs, setJobs, jobsStatus, fetchJobs,
        showRecruiterLogin, setShowRecruiterLogin, companyToken, setCompanyToken, companyData, setCompanyData,
        backendUrl, userData, setUserData, userApplications, setUserApplications, userStatus, fetchUserData, fetchUserApplications, savedJobs, savedStatus, fetchSavedJobs, toggleSavedJob
    }}>{children}</AppContext.Provider>;
}
