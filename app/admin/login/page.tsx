"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault(); setError(""); const res=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})}); const data=await res.json(); if(res.ok)router.push("/admin/dashboard"); else setError(data.error||"Login failed");}
 return <div className="form-page"><form className="auth-card" onSubmit={submit}><Image src="/ark-glass-logo.jpg" width={1080} height={1080} sizes="128px" className="admin-login-logo" alt="ARK GLASS" preload /><p className="section-kicker">Private administration</p><h1>Sign in</h1><div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username" /></div><div className="field"><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" /></div>{error&&<p className="error-text">{error}</p>}<button type="submit">Sign in</button></form></div>
}
