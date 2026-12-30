import {useContext} from 'react';
import {NavLink,Outlet,Link,Navigate,useLocation} from 'react-router-dom';
import {AppContext} from '../context/AppContext';
export default function Dashboard(){
 const {companyData,companyToken,setCompanyData,setCompanyToken,setShowRecruiterLogin}=useContext(AppContext);const location=useLocation();
 function logout(){localStorage.removeItem('companyToken');setCompanyToken(null);setCompanyData(null);}
 if(!companyToken)return <main className="portal-main"><div className="portal-panel"><h1>Recruiter dashboard</h1><p>Sign in to manage jobs.</p><div className="portal-row"><button className="portal-primary" onClick={()=>setShowRecruiterLogin(true)}>Recruiter login</button><Link to="/live" className="portal-outline">Back to jobs</Link></div></div></main>;
 if(location.pathname==='/dashboard'||location.pathname==='/dashboard/')return <Navigate to="/dashboard/analytics" replace/>;
 return <div className="portal-dash"><header className="portal-dash-header"><Link className="portal-brand" to="/live"><span className="portal-logo"><i/><i/><i/></span>Talent<span>Lane</span></Link><div className="portal-row">{companyData&&<span className="portal-person"><img src={companyData.image} alt=""/><strong>{companyData.name}</strong></span>}<button className="portal-outline" onClick={logout}>Log out</button></div></header><div className="portal-dash-body"><aside><p>Recruiter workspace</p><NavLink to="/dashboard/analytics">Recruiter analytics</NavLink><NavLink to="/dashboard/manage-jobs">Manage jobs</NavLink><NavLink to="/dashboard/add-job">Publish a job</NavLink><NavLink to="/dashboard/view-applications">Candidate pipeline</NavLink><Link to="/live">View live portal ↗</Link></aside><main><Outlet/></main></div></div>
}
