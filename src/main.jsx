import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from 'axios';

// Konfigurasi dasar API
axios.defaults.baseURL = 'http://localhost:8000/api';

// =================================================================
// 1. REQUEST INTERCEPTOR (PETUGAS PENYEMAT TIKET)
// Mencegah error 401 dengan memastikan token selalu dibawa
// =================================================================
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.Accept = 'application/json';
  }
  return config;
});

// =================================================================
// 2. RESPONSE INTERCEPTOR (SATPAM PENJAGA)
// =================================================================
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('access_token');
      // Arahkan ke halaman login dengan pesan
      //window.location.href = '/?error=unauthorized';
    }
    return Promise.reject(error);
  }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)