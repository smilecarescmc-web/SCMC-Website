"use client";

import {useState, type ComponentType} from 'react'
import {useCurrentUser, type NavbarProps} from 'sanity'

export const StudioNavbar: ComponentType<NavbarProps> = () => {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  return <header style={{alignItems:'center',background:'#0B1412',borderBottom:'1px solid #24443A',color:'#F8FAFC',display:'flex',gap:16,minHeight:64,padding:'8px 20px',position:'relative',zIndex:20}}>
    <a href="/studio" aria-label="Smile Care Control Room" style={{alignItems:'center',color:'inherit',display:'flex',gap:12,textDecoration:'none'}}>
      <img src="/assets/smilecare-official/brand/logo.png" alt="Smile Care Medical Center" style={{height:40,objectFit:'contain',width:120}} />
      <span style={{border:'1px solid #34D399',borderRadius:999,color:'#34D399',fontSize:12,padding:'5px 10px'}}>Content &amp; CRM Control Room</span>
    </a>
    <div style={{alignItems:'center',display:'flex',gap:16,marginLeft:'auto'}}>
      <a href="https://smilecare.ae" target="_blank" rel="noreferrer" style={{color:'#A7C4B8',fontSize:13}}>View Live Site ↗</a>
      <span style={{color:'#A7C4B8',fontSize:11}}>Engineered by 7Z Magic</span>
      <div style={{position:'relative'}}>
        <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)} style={{background:'#10201C',border:'1px solid #24443A',borderRadius:8,color:'#F8FAFC',cursor:'pointer',padding:'8px 12px'}}>{user?.name || 'Account'} ▾</button>
        {open && <div role="menu" style={{background:'#10201C',border:'1px solid #24443A',borderRadius:8,minWidth:220,padding:12,position:'absolute',right:0,top:'calc(100% + 8px)'}}><strong>{user?.name || 'Studio account'}</strong>{user?.email && <div style={{color:'#A7C4B8',fontSize:12,marginTop:4}}>{user.email}</div>}</div>}
      </div>
    </div>
  </header>
}
