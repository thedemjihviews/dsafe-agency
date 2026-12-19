import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Loader from './components/Loader';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';
export default function App(){const [ready,setReady]=useState(false);const isAdmin=window.location.pathname.replace(/\\/$/,'')==='/admin';useEffect(()=>{const t=window.setTimeout(()=>setReady(true),1250);return()=>window.clearTimeout(t)},[]);return <><AnimatePresence>{!ready&&<Loader key="loader"/>}</AnimatePresence>{ready&&(isAdmin?<AdminPage/>:<HomePage/>)}</>}