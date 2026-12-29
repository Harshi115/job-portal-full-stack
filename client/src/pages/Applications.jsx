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

const Applications = () => {

  const { user, isLoaded } = useUser()
  const { openSignIn } = useClerk()
  const { getToken } = useAuth()

  const [isEdit, setIsEdit] = useState(false)
  const [resume, setResume] = useState(null)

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
        <h2 className='text-xl font-semibold mb-4'>Jobs Applied</h2>
        {!userApplications.length && <p className='mb-4 text-gray-500'>Your submitted applications will appear here.</p>}
        <div className='overflow-x-auto'><table className='min-w-full bg-white border rounded-lg'>
          <thead>
            <tr>
              <th className='py-3 px-4 border-b text-left'>Company</th>
              <th className='py-3 px-4 border-b text-left'>Job Title</th>
              <th className='py-3 px-4 border-b text-left max-sm:hidden'>Location</th>
              <th className='py-3 px-4 border-b text-left max-sm:hidden'>Date</th>
              <th className='py-3 px-4 border-b text-left'>Status</th>
            </tr>
          </thead>
          <tbody>
            {userApplications.filter(job => job.jobId && job.companyId).map((job, index) => true ? (
              <tr key={index}>
                <td className='py-3 px-4 flex items-center gap-2 border-b'>
                  <img className='w-8 h-8' src={job.companyId.image} alt="" />
                  {job.companyId.name}
                </td>
                <td className='py-2 px-4 border-b'>{job.jobId.title}</td>
                <td className='py-2 px-4 border-b max-sm:hidden'>{job.jobId.location}</td>
                <td className='py-2 px-4 border-b max-sm:hidden'>{moment(job.date).format('ll')}</td>
                <td className='py-2 px-4 border-b'>
                  <span className={`${job.status === 'Accepted' ? 'bg-green-100' : job.status === 'Rejected' ? 'bg-red-100' : 'bg-blue-100'} px-4 py-1.5 rounded`}>
                    {job.status}
                  </span>
                </td>
              </tr>
            ) : (null))}
          </tbody>
        </table></div>
      </div>
      <Footer />
    </>
  ) : <Loading />
}

export default Applications