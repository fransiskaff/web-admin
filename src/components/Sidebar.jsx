import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  // Fungsi untuk mengecek menu mana yang sedang aktif
  const isActive = (path) => location.pathname === path ? 'btn-primary shadow-sm' : 'btn-outline-light border-0';

  return (
    <nav className="bg-dark text-white min-vh-100 p-3 shadow" 
         style={{ width: '250px', position: 'fixed', left: 0, top: 0, zIndex: 1000 }}>
      
      <div className="text-center mb-4 mt-2">
        <h5 className="fw-bold text-uppercase small tracking-widest">Admin Panel</h5>
        <hr className="text-secondary" />
      </div>

      <div className="d-flex flex-column gap-2">
        <Link to="/dashboard" className={`btn text-start ${isActive('/dashboard')}`}>
          <i className="bi bi-speedometer2 me-2"></i> Dashboard
        </Link>
        
        <Link to="/stok" className={`btn text-start ${isActive('/stok')}`}>
          <i className="bi bi-box-seam me-2"></i> Master Produk
        </Link>
        <Link to="/pantauan-stok" className={`btn text-start ${isActive('/pantauan-stok')}`}>
          <i className="bi bi-boxes me-2"></i> Stok Produk
        </Link>

        <Link to="/input-stok" className={`btn text-start ${isActive('/input-stok')}`}>
          <i className="bi bi-arrow-left-right me-2"></i> Transaksi Stok
        </Link>

        <Link to="/riwayat" className={`btn text-start ${isActive('/riwayat')}`}>
          <i className="bi bi-clock-history me-2"></i> Riwayat Transaksi
        </Link>

        <Link to="/toko" className={`btn text-start ${isActive('/toko')}`}>
          <i className="bi bi-shop me-2"></i> Master Toko
        </Link>

        <Link to="/salesman" className={`btn text-start ${isActive('/salesman')}`}>
          <i className="bi bi-people me-2"></i> Master Salesman
        </Link>

      </div>

      <div className="position-absolute bottom-0 start-0 w-100 p-3">
        <hr className="text-secondary" />
        <Link to="/" className="btn btn-outline-danger w-100 text-start border-0">
          <i className="bi bi-box-arrow-left me-2"></i> Keluar
        </Link>
      </div>
    </nav>
  );
};

export default Sidebar;