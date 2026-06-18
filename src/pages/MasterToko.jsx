import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css'; 

export default function MasterToko() {
    const [tokoList, setTokoList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [searchTerm, setSearchTerm] = useState('');
    
    const areaList = [
        "Surabaya Pusat", "Surabaya Timur", "Surabaya Barat", 
        "Surabaya Selatan", "Surabaya Utara", "Sidoarjo", "Gresik"
    ];
    
    const [formData, setFormData] = useState({ 
        nama_toko: '', 
        alamat: '', 
        area: '' 
    });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await axios.get('http://localhost:8000/api/toko', { 
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
            });

            const data = Array.isArray(res.data) ? res.data : (res.data.data || []);
            setTokoList(data);
        } catch (error) {
            console.error("Gagal menarik data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.post('http://localhost:8000/api/toko', formData, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            
            alert('Toko berhasil ditambahkan!');
            setFormData({ nama_toko: '', alamat: '', area: '' }); 
            fetchData(); 
        } catch (error) {
            alert(error.response?.data?.message || 'Gagal menambahkan data.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleHapus = async (id) => {
        if (window.confirm('Hapus toko ini? Semua riwayat transaksinya juga akan terhapus.')) {
            try {
                const token = localStorage.getItem('access_token');
                await axios.delete(`http://localhost:8000/api/toko/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });
                fetchData();
            } catch (error) {
                console.error("Gagal menghapus:", error);
                alert("Gagal menghapus.");
            }
        }
    };

const handleRunClustering = async () => {
    try {
        const token = localStorage.getItem('access_token');
        await axios.post('http://localhost:8000/api/toko/clustering', {}, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        alert('Analisis AI Berhasil!');
        
        fetchData(); 
        
    } catch {
        alert('Gagal melakukan clustering.');
    }
};

    // 2. LOGIKA FILTER PENCARIAN
    const filteredToko = tokoList.filter((toko) => {
        const searchLower = searchTerm.toLowerCase();
        return (
            (toko.nama_toko && toko.nama_toko.toLowerCase().includes(searchLower)) ||
            (toko.alamat && toko.alamat.toLowerCase().includes(searchLower)) ||
            (toko.area && toko.area.toLowerCase().includes(searchLower))
        );
    });

    

    return (
        <div>
            <div className="mb-4 mt-2">
                <h2 className="fw-bold text-dark mb-0">Master Data Toko</h2>
            </div>

            {/* FORM TAMBAH TOKO */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        <div className="col-md-4">
                            <label className="form-label fw-bold">Nama Toko</label>
                            <input 
                                className="form-control bg-light" 
                                value={formData.nama_toko} 
                                onChange={(e) => setFormData({...formData, nama_toko: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-bold">Alamat</label>
                            <input 
                                className="form-control bg-light" 
                                value={formData.alamat} 
                                onChange={(e) => setFormData({...formData, alamat: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-bold">Area</label>
                            <select 
                                className="form-select bg-light" 
                                value={formData.area} 
                                onChange={(e) => setFormData({...formData, area: e.target.value})} 
                                required
                            >
                                <option value="" disabled>-- Pilih Area --</option>
                                {areaList.map(a => <option key={a} value={a}>{a}</option>)}
                            </select>
                        </div>
                        <div className="col-12 mt-4">
                            <button className="btn btn-success fw-bold px-4" disabled={isSubmitting}>
                                {isSubmitting ? 'Menyimpan...' : '+ Simpan Data Toko'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* TABEL DATA TOKO */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
                    <h5 className="fw-bold text-dark mb-3 mb-md-0">Daftar Toko</h5>
                    <div className="d-flex gap-2 align-items-center" style={{ width: '100%', maxWidth: '500px' }}>
                        <button
                            type="button"
                            className="btn btn-outline-primary fw-bold"
                            onClick={handleRunClustering}
                        >
                            <i className="bi bi-robot me-1"></i> Analisis AI
                        </button>
                        <input
                            type="text"
                            className="form-control bg-light rounded-pill px-4"
                            placeholder="Cari nama toko, alamat, atau area..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">
                    {/* IMPLEMENTASI isLoading UNTUK MENGHILANGKAN ERROR ESLINT */}
                    {isLoading ? (
                        <div className="text-center py-5 text-muted">
                            <div className="spinner-border text-primary mb-2" role="status"></div>
                            <br />
                            Memuat data toko...
                        </div>
                    ) : (
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="py-3 text-secondary">ID</th>
                                    <th className="py-3 text-secondary">Nama Toko</th>
                                    <th className="py-3 text-secondary">Alamat</th>
                                    <th className="py-3 text-secondary">Area</th>
                                    {/* TAMBAHAN KOLOM CLUSTER */}
                                    <th className="py-3 text-secondary text-center">Cluster (AI)</th>
                                    <th className="py-3 text-secondary text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredToko.length > 0 ? (
                                    filteredToko.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3 fw-bold text-secondary">{item.id}</td>
                                            <td className="py-3 fw-bold text-dark">{item.nama_toko}</td>
                                            <td className="py-3 text-muted">{item.alamat}</td>
                                            <td className="py-3">
                                                <span className="badge bg-info text-dark rounded-pill px-3 py-2">
                                                    {item.area}
                                                </span>
                                            </td>

                                            {/* TAMBAHAN DATA CLUSTER DENGAN WARNA DINAMIS */}
                                            <td className="py-3 text-center">
                                                {item.cluster ? (
                                                    <span
                                                        className={`badge ${
                                                            item.cluster === 'Cluster 1'
                                                                ? 'bg-success'
                                                                : item.cluster === 'Cluster 2'
                                                                ? 'bg-warning text-dark'
                                                                : 'bg-primary'
                                                        } rounded-pill px-3 py-2 shadow-sm`}
                                                    >
                                                        <i className="bi bi-robot me-1"></i> {item.cluster}
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-secondary text-light rounded-pill px-3 py-2">
                                                        Belum Dianalisis
                                                    </span>
                                                )}
                                            </td>

                                            <td className="py-3 text-center">
                                                <button
                                                    onClick={() => handleHapus(item.id)}
                                                    className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold"
                                                >
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-4 text-muted">
                                            {searchTerm ? 'Pencarian tidak menemukan hasil.' : 'Data toko masih kosong.'}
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