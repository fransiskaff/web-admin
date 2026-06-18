import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Stok() {
    const [produkList, setProdukList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('http://localhost:8000/api/produk', {
                headers: { 
                    'Authorization': `Bearer ${token}`, 
                    'Accept': 'application/json' 
                }
            });
            
            // Pengamanan mapping array
            const data = Array.isArray(response.data) ? response.data : response.data.data || [];
            setProdukList(data);
        } catch (error) {
            console.error("Gagal menarik data stok:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter pencarian berdasarkan Nama Produk atau SKU
    const filteredProduk = produkList.filter(item => {
        const nama = (item.nama_produk || '').toLowerCase();
        const sku = (item.sku || '').toLowerCase();
        const keyword = searchTerm.toLowerCase();
        return nama.includes(keyword) || sku.includes(keyword);
    });

    return (
        <div>
            <div className="d-flex justify-content-between align-items-end mb-4 mt-2">
                <div>
                    <h2 className="fw-bold text-dark mb-0">Jumlah Stok Gudang</h2>
                    <p className="text-muted mt-1 mb-0">Monitor ketersediaan inventaris dan status stok barang secara real-time.</p>
                </div>
                <button 
                    className="btn btn-outline-primary px-4 py-2 fw-bold shadow-sm"
                    style={{ borderRadius: '8px' }}
                    onClick={fetchData}
                    disabled={isLoading}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>Segarkan Data
                </button>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                {/* --- KOTAK PENCARIAN --- */}
                <div className="mb-4">
                    <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                            <i className="bi bi-search text-muted"></i>
                        </span>
                        <input 
                            type="text" 
                            className="form-control bg-light border-start-0 ps-0" 
                            placeholder="Cari berdasarkan nama barang atau SKU..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* --- TABEL STOK --- */}
                <div className="table-responsive">
                    {isLoading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <div className="mt-2 text-muted">Memuat inventaris...</div>
                        </div>
                    ) : (
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="py-3 text-secondary">SKU</th>
                                    <th className="py-3 text-secondary">Nama Barang</th>
                                    <th className="py-3 text-secondary text-center">Harga Satuan</th>
                                    <th className="py-3 text-secondary text-center">Sisa Stok</th>
                                    <th className="py-3 text-secondary text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProduk.length > 0 ? (
                                    filteredProduk.map((item) => {
                                        const stok = item.stok_fisik || 0;
                                        
                                        // Logika Indikator Status Stok
                                        let badgeClass = "bg-success";
                                        let statusText = "Aman";
                                        
                                        if (stok === 0) {
                                            badgeClass = "bg-danger";
                                            statusText = "Habis";
                                        } else if (stok <= 10) { // Angka 10 bisa disesuaikan dengan batas minimum (buffer stock) Anda
                                            badgeClass = "bg-warning text-dark";
                                            statusText = "Menipis";
                                        }

                                        return (
                                            <tr key={item.id}>
                                                <td className="py-3 fw-bold text-muted">
                                                    {item.sku || '-'}
                                                </td>
                                                <td className="py-3 fw-bold text-dark">
                                                    {item.nama_produk}
                                                </td>
                                                <td className="py-3 text-center text-muted">
                                                    Rp {(item.harga || item.harga_satuan || 0).toLocaleString('id-ID')}
                                                </td>
                                                <td className="py-3 text-center">
                                                    <span className="fs-5 fw-bold text-dark">{stok}</span>
                                                </td>
                                                <td className="py-3 text-center">
                                                    <span className={`badge ${badgeClass} rounded-pill px-3 py-2`}>
                                                        {statusText}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            <i className="bi bi-box-seam fs-1 d-block mb-3 opacity-50"></i>
                                            Tidak ada barang yang ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}