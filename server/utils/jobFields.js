export const WORK_MODES=['On-site','Hybrid','Remote'];
export const EMPLOYMENT_TYPES=['Full-time','Part-time','Contract','Internship'];
export const APPLICATION_STAGES=['Pending','In review','Interview','Accepted','Rejected'];
export function normalizeListing(body={}){
 const fields={};
 for(const [key,max] of [['title',120],['description',12000],['location',100],['category',80],['level',80]]){
  if(typeof body[key]!=='string'||!body[key].trim()||body[key].trim().length>max)return {error:'Complete '+key+' (maximum '+max+' characters).'};
  fields[key]=body[key].trim();
 }
 const salary=Number(body.salary);
 if(!Number.isFinite(salary)||salary<=0||salary>1e9)return {error:'Enter a valid positive annual salary.'};
 fields.salary=salary;
 fields.mode=body.mode??'On-site';
 fields.employmentType=body.employmentType??'Full-time';
 if(!WORK_MODES.includes(fields.mode)||!EMPLOYMENT_TYPES.includes(fields.employmentType))return {error:'Choose a valid work style and job type.'};
 const skills=Array.isArray(body.skills)?body.skills:typeof body.skills==='string'?body.skills.split(','):[];
 if(skills.length>20||skills.some(x=>typeof x!=='string'||x.trim().length>50))return {error:'Add up to 20 skills, each under 50 characters.'};
 fields.skills=[...new Set(skills.map(x=>x.trim()).filter(Boolean))];
 return {fields};
}
