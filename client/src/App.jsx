import { useContext } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import ApplyJob from './pages/ApplyJob'
import Applications from './pages/Applications'
import RecruiterLogin from './components/RecruiterLogin'
import { AppContext } from './context/AppContext'
import Dashboard from './pages/Dashboard'
import AddJob from './pages/AddJob'
import SavedJobs from './pages/SavedJobs'
import CandidateProfile from './pages/CandidateProfile'
import ManageJobs from './pages/ManageJobs'
import RecruiterAnalytics from './pages/RecruiterAnalytics'
import ViewApplications from './pages/ViewApplications'
import 'quill/dist/quill.snow.css'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {

  const { showRecruiterLogin, companyToken } = useContext(AppContext)

  return (
    <div className='live-shell'>
      {showRecruiterLogin && <RecruiterLogin />}
      <ToastContainer />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/live' element={<Home />} />
        <Route path='/saved' element={<SavedJobs />} />
        <Route path='/profile' element={<CandidateProfile />} />
        <Route path='/apply-job/:id' element={<ApplyJob />} />
        <Route path='/applications' element={<Applications />} />
        <Route path='/dashboard' element={<Dashboard />}>
          {
            companyToken ? <>
              <Route path='add-job' element={<AddJob />} />
              <Route path='edit-job/:id' element={<AddJob />} />
              <Route path='manage-jobs' element={<ManageJobs />} />
              <Route path='analytics' element={<RecruiterAnalytics />} />
              <Route path='view-applications' element={<ViewApplications />} />
            </> : null
          }
        </Route>
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </div>
  )
}

export default App