import {useState} from 'react';
import axios from 'axios';
import {toast} from 'react-toastify';
import {errorMessage} from '../utils/jobs';
export default function ApplicationPlanner({application,backendUrl,getToken,onSaved}){
 const [note,setNote]=useState(application.candidateNote||''),[date,setDate]=useState(application.followUpDate||''),[busy,setBusy]=useState(false);
 async function save(e){e.preventDefault();setBusy(true);try{const token=await getToken();const {data}=await axios.patch(backendUrl+'/api/users/applications/'+application._id+'/planner',{note,followUpDate:date||null},{headers:{Authorization:'Bearer '+token}});if(!data.success)throw Error(data.message);await onSaved(data.planner);toast.success('Private planner saved');}catch(e){toast.error(errorMessage(e,'Unable to save your planner.'));}finally{setBusy(false);}}
 return <form className="portal-form portal-planner" onSubmit={save}><h3>Your private follow-up planner</h3><p className="portal-quiet">Only you can see these notes and dates. This does not send reminders or messages to employers.</p><label>Follow-up date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Personal notes<textarea value={note} maxLength={1000} rows={3} onChange={e=>setNote(e.target.value)} placeholder="Questions to ask, next steps, interview prep…"/></label><button className="portal-primary" disabled={busy}>{busy?'Saving…':'Save planner'}</button></form>
}
