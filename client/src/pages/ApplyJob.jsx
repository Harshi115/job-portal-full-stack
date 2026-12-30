import { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import Loading from '../components/Loading'
import Navbar from '../components/Navbar'
import { assets } from '../assets/assets'
import kconvert from 'k-convert';
import moment from 'moment';
import JobCard from '../components/JobCard'
import Footer from '../components/Footer'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useAuth } from '@clerk/clerk-react'
import { descriptionText, errorMessage } from '../utils/jobs'

const ApplyJob = () => {

  const { id } = useParams()

  const { getToken } = useAuth()

  const navigate = useNavigate()

  const [JobData, setJobData] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [applying, setApplying] = useState(false)
  const [coverMessage,setCoverMessage]=useState('')

  const { jobs, backendUrl, userData, userApplications, fetchUserApplications } = useContext(AppContext)

  const isAlreadyApplied = !!JobData && userApplications.some(item => item.jobId?._id === JobData._id)
  const fetchJob = async () => {
    setJobData(null); setLoadError('')

    try {

      const { data } = await axios.get(backendUrl + `/api/jobs/${id}`)

      if (data.success) {
        setJobData(data.job)
      } else {
        setLoadError(data.message || 'Job not found.')
      }

    } catch (error) {
      setLoadError(errorMessage(error, 'Unable to load this job.'))
    }

  }

  const applyHandler = async () => {
    if (applying || isAlreadyApplied) return;
    try {

      if (!userData) {
        return toast.error('Login to apply for jobs')
      }

      if (!userData.resume) {
        navigate('/applications')
        return toast.error('Upload resume to apply')
      }

      setApplying(true)
      const token = await getToken()

      const { data } = await axios.post(backendUrl + '/api/users/apply',
        { jobId: JobData._id, coverMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (data.success) {
        toast.success(data.message)
        fetchUserApplications()
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(errorMessage(error, 'Application could not be submitted.'))
    } finally { setApplying(false) }
  }

  useEffect(() => {
    fetchJob()
  }, [id])

  return JobData ? (
    <>
      <Navbar />

      <div className='min-h-screen flex flex-col py-10 container px-4 2xl:px-20 mx-auto'>
        <div className='bg-white text-black rounded-lg w-ful'>
          <div className='flex justify-center md:justify-between flex-wrap gap-8 px-14 py-20  mb-6 bg-violet-50 border border-violet-200 rounded-xl'>
            <div className='flex flex-col md:flex-row items-center'>
              <img className='h-24 bg-white rounded-lg p-4 mr-4 max-md:mb-4 border' src={JobData.companyId.image} alt="" />
              <div className='text-center md:text-left text-neutral-700'>
                <h1 className='text-2xl sm:text-4xl font-medium'>{JobData.title}</h1>
                <div className='flex flex-row flex-wrap max-md:justify-center gap-y-2 gap-6 items-center text-gray-600 mt-2'>
                  <span className='flex items-center gap-1'>
                    <img src={assets.suitcase_icon} alt="" />
                    {JobData.companyId.name}
                  </span>
                  <span className='flex items-center gap-1'>
                    <img src={assets.location_icon} alt="" />
                    {JobData.location}
                  </span>
                  <span className='flex items-center gap-1'>
                    <img src={assets.person_icon} alt="" />
                    {JobData.level}
                  </span>
                  <span className='flex items-center gap-1'>
                    <img src={assets.money_icon} alt="" />
                    CTC: {kconvert.convertTo(JobData.salary)}
                  </span>
                </div>
              </div>
            </div>

            <div className='flex flex-col justify-center text-end text-sm max-md:mx-auto max-md:text-center'>
              <button disabled={isAlreadyApplied || applying} onClick={()=>document.getElementById('apply-section')?.scrollIntoView({behavior:'smooth'})} className='portal-primary'>{isAlreadyApplied ? 'Already Applied' : applying ? 'Applying…' : 'Apply Now'}</button>
              <p className='mt-1 text-gray-600'>Posted {moment(JobData.date).fromNow()}</p>
            </div>

          </div>

          <div className='flex flex-col lg:flex-row justify-between items-start'>
            <div className='w-full lg:w-2/3' id='apply-section'>
              <h2 className='font-bold text-2xl mb-4'>Job description</h2>
              <div className='portal-tags mb-4'><span>{JobData.mode||'On-site'}</span><span>{JobData.employmentType||'Full-time'}</span></div>
              {!!JobData.skills?.length&&<div className='portal-skills mb-5'>{JobData.skills.map(skill=><span key={skill}>{skill}</span>)}</div>}
              <div className='rich-text whitespace-pre-wrap leading-relaxed'>{descriptionText(JobData.description)}</div>
              {!isAlreadyApplied&&<label className='portal-field mt-8'>Cover message (optional)<textarea rows={5} maxLength={1500} value={coverMessage} onChange={e=>setCoverMessage(e.target.value)} placeholder='Explain why you are interested in this role.'/></label>}
              <button disabled={isAlreadyApplied || applying} onClick={applyHandler} className='portal-primary mt-4'>{isAlreadyApplied ? 'Already Applied' : applying ? 'Applying…' : 'Apply Now'}</button>
            </div>
            {/* Right Section More Jobs */}
            <div className='w-full lg:w-1/3 mt-8 lg:mt-0 lg:ml-8 space-y-5'>
              <h2>More jobs from {JobData.companyId.name}</h2>
              {jobs.filter(job => job._id !== JobData._id && job.companyId?._id === JobData.companyId?._id)
                .filter(job => {
                  // Set of applied jobIds
                  const appliedJobsIds = new Set(userApplications.map(app => app.jobId && app.jobId._id))
                  // Return true if the user has not already applied for this job
                  return !appliedJobsIds.has(job._id)
                }).slice(0, 4)
                .map((job, index) => <JobCard key={index} job={job} />)}
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </>
  ) : (
    loadError ? <><Navbar /><main className='container mx-auto p-8'><p role='alert'>{loadError}</p><button className='text-blue-700 underline mr-5 mt-4' onClick={fetchJob}>Retry</button><button className='text-blue-700 underline' onClick={() => navigate('/live')}>Back to jobs</button></main></> : <Loading />
  )
}

export default ApplyJob