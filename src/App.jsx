import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import InputStok from './pages/InputStok';
import RiwayatTransaksi from './pages/RiwayatTransaksi';
import MasterToko from './pages/MasterToko';
import MasterSalesman from './pages/MasterSalesman';
import MasterProduk from './pages/MasterProduk'; 

// 1. TAMBAHKAN IMPORT HALAMAN BARU ANDA DI SINI
import Stok from './pages/Stok'; 

import Sidebar from './components/Sidebar'; 

// --- SATPAM & TUKANG BANGUNAN (PROTECTED LAYOUT) ---
// eslint-disable-next-line react/prop-types
const ProtectedLayout = ({ children }) => {
  const token = localStorage.getItem('access_token');
  
  if (!token || token === "undefined" || token === "null") {
    return <Navigate to="/" replace />; // Tendang jika tidak ada token
  }
  
  // Jika token ada, bungkus dengan Sidebar dan Margin yang benar
  return (
    <div className="bg-light min-vh-100 d-flex">
        <Sidebar />
        <main className="p-4" style={{ marginLeft: '250px', width: 'calc(100% - 250px)' }}>
            {children}
        </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        {/* RUTE LOGIN: Bebas masuk, dan TIDAK pakai Sidebar */}
        <Route path="/" element={<Login />} />

        {/* RUTE RAHASIA: Otomatis dibungkus Sidebar dan Margin */}
        <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
        
        {/* 2. UBAH PATH MENJADI /stok AGAR COCOK DENGAN TOMBOL MASTER PRODUK DI SIDEBAR */}
        <Route path="/stok" element={<ProtectedLayout><MasterProduk /></ProtectedLayout>} />
        
        {/* 3. GUNAKAN KOMPONEN <Stok /> YANG BENAR UNTUK PANTAUAN STOK */}
        <Route path="/pantauan-stok" element={<ProtectedLayout><Stok /></ProtectedLayout>} />
        
        <Route path="/input-stok" element={<ProtectedLayout><InputStok /></ProtectedLayout>} />
        <Route path="/riwayat" element={<ProtectedLayout><RiwayatTransaksi /></ProtectedLayout>} />
        <Route path="/toko" element={<ProtectedLayout><MasterToko /></ProtectedLayout>} />
        <Route path="/salesman" element={<ProtectedLayout><MasterSalesman /></ProtectedLayout>} />
      </Routes>
    </Router>
  );
}

export default App;