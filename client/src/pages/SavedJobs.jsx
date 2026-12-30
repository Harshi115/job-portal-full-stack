import {useContext} from 'react';
import {useClerk,useUser} from '@clerk/clerk-react';
import {Link} from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import JobCard from '../components/JobCard';
import CompareJobs from '../components/CompareJobs';
import {AppContext} from '../context/AppContext';
export default function SavedJobs(){
 const {user,isLoaded}=useUser();const {openSignIn}=useClerk();const {savedJobs,savedStatus,fetchSavedJobs,userData}=useContext(AppContext);
 return <><Navbar/><main className="portal-main"><div className="portal-page-head"><h1>Your shortlist</h1><p>Keep your favourite jobs together, synced with your account.</p></div>
 {!isLoaded||savedStatus==='loading'?<p role="status">Loading shortlist…</p>:!user?<div className="portal-panel"><p>Sign in to save roles across devices.</p><button className="portal-primary mt-4" onClick={()=>openSignIn()}>Sign in</button></div>:savedStatus==='error'?<div className="portal-panel" role="alert">Could not load saved jobs. <button className="portal-outline" onClick={fetchSavedJobs}>Retry</button></div>:savedJobs.length?<>{savedJobs.length>1&&<CompareJobs jobs={savedJobs} profileSkills={userData?.skills}/>}<div className="portal-job-grid">{savedJobs.map(j=><JobCard key={j._id} job={j}/>)}</div></>:<div className="portal-panel"><h2>No saved jobs yet</h2><p>Browse roles and bookmark the ones you like.</p><Link className="portal-primary mt-4" to="/live">Find jobs</Link></div>}</main><Footer/></>
}
