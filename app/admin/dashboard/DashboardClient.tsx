"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

type Category={_id:string;name:string;slug:string};
type Product={_id:string;name:string;description:string;price?:number;quantity?:number;images:string[];featured:boolean;visible:boolean;createdAt:string;category:{_id:string;name:string}};

function isStringArray(value:unknown):value is string[]{return Array.isArray(value)&&value.every(item=>typeof item==="string");}

export default function DashboardClient(){
 const [tab,setTab]=useState<"products"|"categories">("products");
 const [products,setProducts]=useState<Product[]>([]);
 const [categories,setCategories]=useState<Category[]>([]);
 const [modal,setModal]=useState(false);
 const [editing,setEditing]=useState<Product|null>(null);
 const [error,setError]=useState("");
 const [uploading,setUploading]=useState(false);
 const [form,setForm]=useState({name:"",description:"",price:"",quantity:"",category:"",featured:false,visible:true,images:[""]});

 async function load(){
  const [p,c]=await Promise.all([fetch("/api/products?includeHidden=true").then(r=>r.json()),fetch("/api/categories").then(r=>r.json())]);
  setProducts(Array.isArray(p)?p:[]); setCategories(Array.isArray(c)?c:[]);
 }
 useEffect(()=>{load()},[]);
 function openAdd(){setEditing(null);setForm({name:"",description:"",price:"",quantity:"",category:categories[0]?._id||"",featured:false,visible:true,images:[""]});setModal(true);setError("");}
 function openEdit(p:Product){setEditing(p);setForm({name:p.name,description:p.description,price:p.price===undefined?"":String(p.price),quantity:p.quantity===undefined?"":String(p.quantity),category:p.category?._id||"",featured:p.featured,visible:p.visible,images:p.images.length?p.images:[""]});setModal(true);setError("");}
 async function upload(files:FileList|null){
  if(!files?.length)return;
  setError("");
  setUploading(true);
  try{
   const data=new FormData(); Array.from(files).forEach(f=>data.append("files",f));
   const res=await fetch("/api/admin/upload",{method:"POST",body:data});
   const json: {error?:string;urls?:unknown}|null=await res.json().catch(()=>null);
   const urls:unknown=json?.urls;
   if(!res.ok||!json||!isStringArray(urls)||!urls.length){
    setError(json?.error||`Image upload failed (HTTP ${res.status})`);return;
   }
   setForm(v=>({...v,images:[...v.images.filter(Boolean),...urls]}));
  }catch{
   setError("Could not reach the image upload service. Check the server and Cloudinary configuration.");
  }finally{
   setUploading(false);
  }
 }
 async function save(e:React.FormEvent){
  e.preventDefault();
  if(uploading)return;
  const price=form.price.trim()===""?NaN:Number(form.price);
  const quantity=form.quantity.trim()===""?NaN:Number(form.quantity);
  if(!Number.isFinite(price)||price<0){setError("Enter a valid price in INR.");return;}
  if(!Number.isSafeInteger(quantity)||quantity<0){setError("Enter a whole number of available units.");return;}
  const payload={...form,price,quantity,images:form.images.filter(Boolean)};
  const res=await fetch(editing?`/api/products/${editing._id}`:"/api/products",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  if(!res.ok){
   const json: {error?:string}|null=await res.json().catch(()=>null);
   setError(json?.error||`Could not save product (HTTP ${res.status})`);return;
  }
  setModal(false);await load();
 }
 async function remove(id:string){
  if(!confirm("Delete this product permanently?"))return;
  await fetch(`/api/products/${id}`,{method:"DELETE"});await load();
 }
 async function logout(){await fetch("/api/admin/logout",{method:"POST"});location.href="/admin/login";}
 async function saveCategory(){
  const name=prompt("Category name"); if(!name)return;
  const res=await fetch("/api/categories",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});
  if(!res.ok){const j=await res.json();alert(j.error||"Could not add category");}await load();
 }
 async function removeCategory(c:Category){
  if(!confirm(`Delete ${c.name}?`))return;
  const res=await fetch(`/api/categories/${c._id}`,{method:"DELETE"});if(!res.ok){const j=await res.json();alert(j.error||"Could not delete category");}await load();
 }
 return <div className="dashboard">
  <aside className="admin-sidebar"><div className="brand"><Image src="/ark-glass-logo.jpg" width={1080} height={1080} sizes="76px" className="admin-brand-logo" alt="ARK GLASS" /></div><nav className="admin-nav"><button className={tab==="products"?"active":""} onClick={()=>setTab("products")}>Products</button><button className={tab==="categories"?"active":""} onClick={()=>setTab("categories")}>Categories</button></nav></aside>
  <main className="admin-main"><div className="admin-top"><h1>Dashboard</h1><button onClick={logout}>Logout</button></div>
   <div className="stats"><div className="stat">Total products<strong>{products.length}</strong></div><div className="stat">Categories<strong>{categories.length}</strong></div><div className="stat">Featured<strong>{products.filter(p=>p.featured).length}</strong></div></div>
   {tab==="products"?<section className="admin-panel"><div className="admin-toolbar"><button onClick={openAdd}>Add product</button></div><table className="admin-table"><thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Quantity</th><th>Status</th><th>Actions</th></tr></thead><tbody>{products.map(p=><tr key={p._id}><td>{p.images?.[0]?<img src={p.images[0]} alt="" />:"—"}</td><td>{p.name}</td><td>{p.category?.name||"—"}</td><td>{typeof p.price==="number"?formatPrice(p.price):"—"}</td><td>{typeof p.quantity==="number"?p.quantity:"—"}</td><td>{p.visible?"Visible":"Hidden"}{p.featured?" · Featured":""}</td><td><div className="table-actions"><button onClick={()=>openEdit(p)}>Edit</button><button onClick={()=>remove(p._id)}>Delete</button></div></td></tr>)}</tbody></table></section>:<section className="admin-panel"><div className="admin-toolbar"><button onClick={saveCategory}>Add category</button></div><table className="admin-table"><thead><tr><th>Name</th><th>Slug</th><th>Actions</th></tr></thead><tbody>{categories.map(c=><tr key={c._id}><td>{c.name}</td><td>{c.slug}</td><td><div className="table-actions"><button onClick={async()=>{const name=prompt("Category name",c.name);if(!name)return;await fetch(`/api/categories/${c._id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});await load();}}>Edit</button><button onClick={()=>removeCategory(c)}>Delete</button></div></td></tr>)}</tbody></table></section>}
  </main>
  {modal&&<div className="modal"><form className="modal-card" onSubmit={save}><h2>{editing?"Edit product":"Add product"}</h2><div className="field"><label htmlFor="product-name">Name</label><input id="product-name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} minLength={2} maxLength={120} required /></div><div className="field"><label htmlFor="product-description">Description</label><textarea id="product-description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} minLength={10} maxLength={5000} required /></div><div className="field"><label htmlFor="product-price">Price (₹ INR)</label><input id="product-price" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required /></div><div className="field"><label htmlFor="product-quantity">Available quantity (units)</label><input id="product-quantity" type="number" min="0" step="1" inputMode="numeric" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} required /></div><div className="field"><label htmlFor="product-category">Category</label><select id="product-category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required><option value="">Select category</option>{categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></div><div className="field"><label>Images</label><input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={e=>upload(e.target.files)} />{uploading&&<p role="status">Uploading image(s) to Cloudinary…</p>}</div>{form.images.filter(Boolean).map((image,i)=><div className="check-row" key={image}><img src={image} alt="" style={{width:70,height:50,objectFit:"cover"}} /><button type="button" onClick={()=>setForm({...form,images:form.images.filter((_,n)=>n!==i)})}>Remove</button></div>) }<label className="check-row"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/>Featured product</label><label className="check-row"><input type="checkbox" checked={form.visible} onChange={e=>setForm({...form,visible:e.target.checked})}/>Visible on website</label>{error&&<p className="error-text">{error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={()=>setModal(false)}>Cancel</button><button type="submit" disabled={uploading}>{uploading?"Uploading…":"Save product"}</button></div></form></div>}
 </div>
}
