import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const MasterProduk = () => {
    const [produk, setProduk] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        id: '',
        sku: '',
        nama_produk: '',
        harga_jual: '',
        isi_per_kardus: 1 
    });

    const fetchProduk = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('http://localhost:8000/api/produk', {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            setProduk(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Gagal memuat data produk:", error);
            setErrorMsg('Gagal terhubung ke server Laravel.');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProduk();
    }, []);

    // LOGIKA FILTER PENCARIAN
    const filteredProduk = produk.filter((item) => {
        const searchLower = searchTerm.toLowerCase();
        return (
            (item.nama_produk && item.nama_produk.toLowerCase().includes(searchLower)) ||
            (item.sku && item.sku.toLowerCase().includes(searchLower))
        );
    });

    const handleOpenAdd = () => {
        setEditMode(false);
        setFormData({ id: '', sku: '', nama_produk: '', harga_jual: '', isi_per_kardus: 1 });
        setShowModal(true);
    };

    const handleOpenEdit = (item) => {
        setEditMode(true);
        setFormData({
            id: item.id,
            sku: item.sku,
            nama_produk: item.nama_produk,
            harga_jual: item.harga_jual,
            isi_per_kardus: item.isi_per_kardus || 1
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
    };

    const handleSimpan = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem('access_token');
            const config = { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } };

            if (editMode) {
                await axios.put(`http://localhost:8000/api/produk/${formData.id}`, formData, config);
                alert('Data produk berhasil diperbarui!');
            } else {
                await axios.post('http://localhost:8000/api/produk', formData, config);
                alert('Produk baru berhasil ditambahkan!');
            }
            
            closeModal();
            fetchProduk(); 
        } catch (error) {
            console.error("Gagal menyimpan produk:", error);
            alert("Gagal menyimpan data. Pastikan form diisi dengan benar dan SKU tidak duplikat.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleHapus = async (id) => {
        if (window.confirm('Apakah Anda yakin ingin menonaktifkan produk ini?')) {
            try {
                const token = localStorage.getItem('access_token');
                await axios.delete(`http://localhost:8000/api/produk/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });
                alert('Produk berhasil dinonaktifkan!');
                fetchProduk();
            } catch (error) {
                console.error('Gagal menonaktifkan produk:', error);
                alert("Terjadi kesalahan sistem.");
            }
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <div className="spinner-border text-primary" role="status"></div>
            </div>
        );
    }

    if (errorMsg) {
        return (
            <div className="d-flex justify-content-center align-items-center w-100" style={{ minHeight: '80vh' }}>
                <div className="text-center text-danger">
                    <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: '4rem' }}></i>
                    <h3 className="fw-bold mt-3">{errorMsg}</h3>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-end mb-4 mt-2">
                <div>
                    <h2 className="fw-bold text-dark mb-0">Master Produk</h2>
                    <p className="text-muted mt-1 mb-0">Kelola informasi katalog barang dan penyesuaian harga jual.</p>
                </div>
                <button className="btn btn-primary px-4 py-2 fw-bold shadow-sm" style={{ borderRadius: '8px' }} onClick={handleOpenAdd}>
                    <i className="bi bi-plus-circle me-2"></i>Tambah Produk
                </button>
            </div>

            <div className="d-flex justify-content-end mb-4">
                <div style={{ width: '100%', maxWidth: '350px' }}>
                    <input
                        type="text"
                        className="form-control bg-light rounded-pill px-4"
                        placeholder="Cari nama produk atau SKU..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="py-3 text-secondary">ID/SKU</th>
                                <th className="py-3 text-secondary">Nama Produk</th>
                                <th className="py-3 text-secondary">Isi/Kardus</th>
                                <th className="py-3 text-secondary">Harga Jual (Rp)</th>
                                <th className="py-3 text-secondary text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProduk.length > 0 ? (
                                filteredProduk.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-3 fw-bold text-secondary align-middle">{item.sku}</td>
                                        <td className="py-3 fw-bold text-dark align-middle">{item.nama_produk}</td>
                                        <td className="py-3 align-middle">{item.isi_per_kardus || 1} Unit</td>
                                        <td className="py-3 align-middle text-success fw-bold">
                                            Rp {item.harga_jual ? item.harga_jual.toLocaleString('id-ID') : '0'}
                                        </td>
                                        <td className="py-3 text-center align-middle">
                                            <button onClick={() => handleOpenEdit(item)} className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold me-2">
                                                <i className="bi bi-pencil-square me-1"></i> Edit
                                            </button>
                                            <button onClick={() => handleHapus(item.id)} className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold">
                                                <i className="bi bi-trash me-1"></i> Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-muted">Katalog produk tidak ditemukan.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL FORM PRODUK --- */}
            {showModal && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="modal-header bg-primary text-white border-bottom-0 pb-3">
                                <h5 className="modal-title fw-bold">{editMode ? 'Edit Produk' : 'Tambah Produk Baru'}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
                            </div>
                            <form onSubmit={handleSimpan}>
                                <div className="modal-body p-4 bg-light">
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Kode Produk / SKU</label>
                                        <input type="text" className="form-control" placeholder="Contoh: PRD-001" value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} required disabled={editMode} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Nama Produk</label>
                                        <input type="text" className="form-control" placeholder="Masukkan nama barang..." value={formData.nama_produk} onChange={(e) => setFormData({...formData, nama_produk: e.target.value})} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Isi per Kardus (Unit)</label>
                                        <input type="number" className="form-control" placeholder="Contoh: 24" value={formData.isi_per_kardus} onChange={(e) => setFormData({...formData, isi_per_kardus: e.target.value})} required min="1" />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Harga Jual (Rp)</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light fw-bold text-muted">Rp</span>
                                            <input type="number" className="form-control" placeholder="Contoh: 150000" value={formData.harga_jual} onChange={(e) => setFormData({...formData, harga_jual: e.target.value})} required min="0" />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-light border-top-0 pt-0">
                                    <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={closeModal} disabled={isSaving}>Batal</button>
                                    <button type="submit" className="btn btn-primary rounded-pill px-4" disabled={isSaving}>
                                        {isSaving ? 'Menyimpan...' : 'Simpan Data'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MasterProduk;