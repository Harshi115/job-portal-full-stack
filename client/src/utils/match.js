// Skill overlap is an exact, case-insensitive comparison, not a hiring or ATS score.
export function skillOverlap(requirements=[],candidate=[]){
 const clean=values=>[...new Map((Array.isArray(values)?values:[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>[x.trim().toLowerCase(),x.trim()])).entries()];
 const needed=clean(requirements),known=new Set(clean(candidate).map(([key])=>key));
 if(!needed.length||!known.size)return null;
 const matched=needed.filter(([key])=>known.has(key)).map(([,name])=>name);
 return {matched,missing:needed.filter(([key])=>!known.has(key)).map(([,name])=>name),total:needed.length};
}
