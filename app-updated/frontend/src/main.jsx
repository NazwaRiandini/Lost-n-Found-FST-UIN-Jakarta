import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import AdminApp from './AdminApp.jsx'
import './styles.css'

// /admin = dashboard admin, selain itu = halaman mahasiswa
const Halaman = location.pathname.startsWith('/admin') ? AdminApp : App

createRoot(document.getElementById('root')).render(<Halaman />)
