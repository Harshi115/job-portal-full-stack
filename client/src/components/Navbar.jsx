import { useContext } from 'react';
import { useClerk, UserButton, useUser } from '@clerk/clerk-react';
import { Link, NavLink } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

export default function Navbar(){
 const {openSignIn}=useClerk();const {user}=useUser();
 const {setShowRecruiterLogin,companyToken,savedJobs}=useContext(AppContext);
 return <header className="portal-nav">
  <div className="portal-nav-inner">
   <Link to="/live" className="portal-brand"><span className="portal-logo" aria-hidden="true"><i/><i/><i/></span>Talent<span>Lane</span></Link>
   <nav aria-label="Main navigation"><NavLink to="/live">Find jobs</NavLink>{user&&<><NavLink to="/saved">Saved {savedJobs.length>0&&<b>{savedJobs.length}</b>}</NavLink><NavLink to="/applications">Applications</NavLink><NavLink to="/profile">Profile</NavLink></>}<NavLink to="/demo">Try demo</NavLink></nav>
   <div className="portal-nav-actions">{companyToken?<Link to="/dashboard" className="portal-outline">Recruiter dashboard</Link>:<button className="portal-outline" onClick={()=>setShowRecruiterLogin(true)}>For recruiters</button>}{user?<UserButton/>:<button className="portal-primary" onClick={()=>openSignIn()}>Sign in</button>}</div>
  </div>
 </header>
}
