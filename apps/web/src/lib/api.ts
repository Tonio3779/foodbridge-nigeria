const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';
export type SessionUser = { id:string; fullName:string; email:string; role:'ADMIN'|'DONOR'|'NGO'|'VOLUNTEER'; phone?:string };
export function getToken(){ return localStorage.getItem('fb_token'); }
export function setSession(token:string,user:SessionUser){ localStorage.setItem('fb_token',token); localStorage.setItem('fb_user',JSON.stringify(user)); }
export function clearSession(){ localStorage.removeItem('fb_token'); localStorage.removeItem('fb_user'); }
export function getUser():SessionUser|null{ try{return JSON.parse(localStorage.getItem('fb_user')||'null')}catch{return null} }
export async function api<T=any>(path:string, options:RequestInit={}):Promise<T>{
 const token=getToken(); const headers:Record<string,string>={'Content-Type':'application/json',...(options.headers as Record<string,string>||{})}; if(token)headers.Authorization=`Bearer ${token}`;
 const res=await fetch(`${API_URL}${path}`,{...options,headers}); const body=await res.json().catch(()=>({message:'Unexpected server response'}));
 if(!res.ok){const msg=Array.isArray(body.message)?body.message.join(', '):body.message||'Request failed';throw new Error(msg)} return body as T;
}
