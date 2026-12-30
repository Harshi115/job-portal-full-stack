import {useContext,useState} from 'react';
import {useClerk,useUser,useAuth} from '@clerk/clerk-react';
import {Link} from 'react-router-dom';
import axios from 'axios';
import {toast} from 'react-toastify';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {AppContext} from '../context/AppContext';
import {errorMessage} from '../utils/jobs';
function Editor({profile,save}){
 const [headline,setHeadline]=useState(profile.headline||'');const [skills,setSkills]=useState((profile.skills||[]).join(', '));const [busy,setBusy]=useState(false);
 return <form className="portal-panel portal-form" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await save({headline,skills:skills.split(',').map(s=>s.trim()).filter(Boolean)});toast.success('Profile saved');}catch(e){toast.error(errorMessage(e,'Could not save profile'));}finally{setBusy(false);}}}><div className="portal-profile-heading"><img src={profile.image} alt=""/><div><h2>{profile.name}</h2><p>{profile.email}</p></div></div><label>Professional headline<input maxLength={120} value={headline} onChange={e=>setHeadline(e.target.value)} placeholder="Full-stack developer"/></label><label>Skills (comma separated)<textarea rows={3} maxLength={1000} value={skills} onChange={e=>setSkills(e.target.value)} placeholder="React, MongoDB, Node.js"/></label><button disabled={busy} className="portal-primary">{busy?'Saving…':'Save profile'}</button><div className="portal-profile-resume"><strong>Résumé</strong><p>{profile.resume?'Résumé on file':'Add a PDF before applying'}</p><Link className="portal-outline" to="/applications">Manage résumé</Link></div></form>
}
export default function CandidateProfile(){
 const {user,isLoaded}=useUser();const {openSignIn}=useClerk();const {getToken}=useAuth();const {userData,userStatus,backendUrl,setUserData,fetchUserData}=useContext(AppContext);
 async function save(body){const {data}=await axios.patch(backendUrl+'/api/users/profile',body,{headers:{Authorization:'Bearer '+await getToken()}});if(!data.success)throw new Error(data.message);setUserData(data.user);}
 return <><Navbar/><main className="portal-main"><div className="portal-page-head"><h1>Your profile</h1><p>Manage the professional details attached to your account.</p></div>{!isLoaded||userStatus==='loading'?<p>Loading profile…</p>:!user?<button className="portal-primary" onClick={()=>openSignIn()}>Sign in</button>:userStatus==='error'?<button className="portal-outline" onClick={fetchUserData}>Retry profile</button>:userData&&<Editor key={userData._id} profile={userData} save={save}/>}</main><Footer/></>
}
