import { useContext, useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { assets } from '../assets/assets'
import moment from 'moment'
import Footer from '../components/Footer'
import { AppContext } from '../context/AppContext'
import { useAuth, useUser, useClerk } from '@clerk/clerk-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import Loading from '../components/Loading'
import ApplicationPlanner from '../components/ApplicationPlanner'

const Applications = () => {

  const { user, isLoaded } = useUser()
  const { openSignIn } = useClerk()
  const { getToken } = useAuth()

  const [isEdit, setIsEdit] = useState(false)
  const [resume, setResume] = useState(null)
  const [stage,setStage]=useState('')
  const [busy,setBusy]=useState(null)
  const [confirmWithdraw,setConfirmWithdraw]=useState(null)
  const [selected,setSelected]=useState(null)

  const { backendUrl, userData, userApplications, userStatus, fetchUserData, fetchUserApplications } = useContext(AppContext)

  const [uploading, setUploading] = useState(false)
  const updateResume = async () => {
    if (!resume || resume.type !== 'application/pdf' || resume.size > 3 * 1024 * 1024) return toast.error('Select a PDF under 3 MB.')
    setUploading(true)

    try {

      const formData = new FormData()
      formData.append('resume', resume)

      const token = await getToken()

      const { data } = await axios.post(backendUrl + '/api/users/update-resume',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (data.success) {
        toast.success(data.message)
        await fetchUserData()
        setIsEdit(false)
        setResume(null)
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    }

    setUploading(false)
  }

  async function withdraw(id){
    setBusy(id);try{const {data}=await axios.post(backendUrl+'/api/users/applications/'+id+'/withdraw',{}, {headers:{Authorization:'Bearer '+await getToken()}});if(!data.success)throw new Error(data.message);toast.success(data.message);await fetchUserApplications();setConfirmWithdraw(null);}catch(error){toast.error(error.response?.data?.message||'Could not withdraw application.');}finally{setBusy(null);}
  }
  useEffect(() => {
    if (user) {
      fetchUserApplications()
    }
  }, [user])

  if (isLoaded && !user) return <><Navbar /><main className='container mx-auto p-8'><p>Sign in to see your applications.</p><button className='bg-blue-700 text-white px-4 py-2 rounded mt-4' onClick={() => openSignIn()}>Sign in</button></main></>
  if (userStatus === 'error') return <><Navbar /><main className='p-8'><p role='alert'>Unable to load your profile.</p><button className='text-blue-700 underline' onClick={fetchUserData}>Retry</button></main></>
  return userData ? (
    <>
      <Navbar />
      <div className='container px-4 min-h-[65vh] 2xl:px-20 mx-auto my-10'>
        <h2 className='text-xl font-semibold'>Your Resume</h2>
        <div className='flex gap-2 mb-6 mt-3'>
          {
            isEdit || !userData.resume
              ? <>
                <label className='flex items-center' htmlFor="resumeUpload">
                  <p className='bg-blue-100 text-blue-600 px-4 py-2 rounded-lg mr-2'>{resume ? resume.name : "Select Resume"}</p>
                  <input id='resumeUpload' onChange={e => setResume(e.target.files[0])} accept='application/pdf' type="file" hidden />
                  <img src={assets.profile_upload_icon} alt="" />
                </label>
                <button disabled={uploading || !resume} onClick={updateResume} className='bg-green-100 border border-green-400 rounded-lg px-4 py-2'>{uploading ? 'Saving…' : 'Save'}</button>
              </>
              : <div className='flex gap-2'>
                <a target='_blank' rel='noreferrer' href={userData.resume} className='bg-blue-100 text-blue-600 px-4 py-2 rounded-lg'>
                  Resume
                </a>
                <button onClick={() => setIsEdit(true)} className='text-gray-500 border border-gray-300 rounded-lg px-4 py-2'>
                  Edit
                </button>
              </div>
          }
        </div>
        <div className='portal-page-head'><h1>My applications</h1><p>Track your hiring progress.</p></div>
        <div className='portal-stat-grid mb-6'>{[['Total',userApplications.length],['In review',userApplications.filter(a=>a.status==='In review').length],['Interviews',userApplications.filter(a=>a.status==='Interview').length],['Accepted',userApplications.filter(a=>a.status==='Accepted').length]].map(([label,num])=><div key={label} className='portal-panel'><small>{label}</small><h2>{num}</h2></div>)}</div>
        <label className='portal-field max-w-xs mb-4'>Filter status<select value={stage} onChange={e=>setStage(e.target.value)}><option value=''>All stages</option>{['Pending','In review','Interview','Accepted','Rejected','Withdrawn'].map(s=><option key={s}>{s}</option>)}</select></label>
        {!userApplications.length && <p className='mb-4 text-gray-500'>Your submitted applications will appear here.</p>}
        <div className='overflow-x-auto'><table className='min-w-full bg-white border rounded-lg'>
          <thead>
            <tr>
              <th className='py-3 px-4 border-b text-left'>Company</th>
              <th className='py-3 px-4 border-b text-left'>Job Title</th>
              <th className='py-3 px-4 border-b text-left max-sm:hidden'>Location</th>
              <th className='py-3 px-4 border-b text-left max-sm:hidden'>Date</th>
              <th className='py-3 px-4 border-b text-left'>Status</th><th className='py-3 px-4 border-b text-left'>Action</th>
            </tr>
          </thead>
          <tbody>
            {userApplications.filter(job => job.jobId && job.companyId && (!stage||job.status===stage)).map((job) => (
              <tr key={job._id}>
                <td className='py-3 px-4 flex items-center gap-2 border-b'>
                  <img className='w-8 h-8' src={job.companyId.image} alt="" />
                  {job.companyId.name}
                </td>
                <td className='py-2 px-4 border-b'>{job.jobId.title}{job.followUpDate&&<small className='portal-follow-up'>Follow-up: {job.followUpDate}</small>}</td>
                <td className='py-2 px-4 border-b max-sm:hidden'>{job.jobId.location}</td>
                <td className='py-2 px-4 border-b max-sm:hidden'>{moment(job.date).format('ll')}</td>
                <td className='py-2 px-4 border-b'>
                  <span className={`${job.status === 'Accepted' ? 'bg-green-100' : job.status === 'Rejected' ? 'bg-red-100' : 'bg-blue-100'} px-4 py-1.5 rounded`}>
                    {job.status}
                  </span>
                </td>
                <td className='py-2 px-4 border-b'><button className='portal-outline mr-2' onClick={()=>setSelected(job)}>Timeline</button>{['Pending','In review','Interview'].includes(job.status)&&<>{confirmWithdraw===job._id?<div className='flex gap-2 flex-wrap'><button disabled={busy===job._id} className='portal-outline' onClick={()=>withdraw(job._id)}>Confirm withdrawal</button><button className='portal-text' onClick={()=>setConfirmWithdraw(null)}>Cancel</button></div>:<button className='portal-text' onClick={()=>setConfirmWithdraw(job._id)}>Withdraw</button>}</>}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
      {selected&&<div className='portal-modal-backdrop' onClick={e=>e.target===e.currentTarget&&setSelected(null)}><section className='portal-modal' role='dialog' aria-modal='true' aria-label='Application timeline'><button className='portal-close' aria-label='Close timeline' onClick={()=>setSelected(null)}>×</button><h2 className='text-xl font-semibold'>{selected.jobId.title}</h2><p>{selected.companyId.name}</p><h3 className='mt-5 font-semibold'>Application timeline</h3><ol className='portal-timeline'>{(selected.history?.length?selected.history:[{status:selected.status,date:selected.date}]).map((entry,i)=><li key={i}><strong>{entry.status}</strong><small>{new Date(entry.date).toLocaleString()}</small></li>)}</ol>{selected.coverMessage&&<><h3 className='mt-5 font-semibold'>Your cover message</h3><p className='whitespace-pre-wrap'>{selected.coverMessage}</p></>}<ApplicationPlanner key={selected._id} application={selected} backendUrl={backendUrl} getToken={getToken} onSaved={async planner=>{setSelected(prev=>prev?{...prev,...planner}:prev);await fetchUserApplications();}}/></section></div>}
      <Footer />
    </>
  ) : <Loading />
}

export default Applications