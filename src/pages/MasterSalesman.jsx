import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const MasterSalesman = () => {
    const [salesmen, setSalesmen] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    const [searchTerm, setSearchTerm] = useState('');

    // --- STATE UNTUK MODAL SET TARGET ---
    const [showModal, setShowModal] = useState(false);
    const [selectedSalesman, setSelectedSalesman] = useState(null);
    const [targetInput, setTargetInput] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // --- STATE UNTUK MODAL TAMBAH SALESMAN ---
    const [showAddModal, setShowAddModal] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        nama_lengkap: '',
        email: '',
        password: '',
        target_bulanan: ''
    });

    // --- STATE UNTUK MODAL EDIT PROFIL ---
    const [showEditModal, setShowEditModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState({
        id: '',
        nama_lengkap: '',
        email: '',
        password: ''
    });

    const fetchSalesmen = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('http://localhost:8000/api/salesman', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });
            setSalesmen(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Gagal memuat data salesman:", error);
            setErrorMsg('Gagal terhubung ke server Laravel.');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSalesmen();
    }, []);

    // --- FUNGSI TARGET ---
    const openTargetModal = (salesman) => {
        setSelectedSalesman(salesman);
        setTargetInput(salesman.target_bulanan || ''); 
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedSalesman(null);
        setTargetInput('');
    };

    const saveTarget = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.put(`http://localhost:8000/api/salesman/${selectedSalesman.id}/target`, 
                { target_bulanan: parseInt(targetInput) },
                { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } }
            );
            closeModal();
            fetchSalesmen(); 
        } catch (error) {
            console.error("Gagal menyimpan target:", error);
            alert("Gagal menyimpan target. Cek koneksi server Anda.");
        } finally {
            setIsSaving(false);
        }
    };

    // --- FUNGSI TAMBAH SALESMAN ---
    const closeAddModal = () => {
        setShowAddModal(false);
        setFormData({ nama_lengkap: '', email: '', password: '', target_bulanan: '' });
    };

    const handleTambahSalesman = async (e) => {
        e.preventDefault();
        setIsAdding(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.post('http://localhost:8000/api/salesman', formData, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            alert('Salesman berhasil ditambahkan!');
            closeAddModal();
            fetchSalesmen(); 
        } catch (error) {
            console.error("Gagal menambahkan salesman:", error);
            alert("Gagal menambahkan salesman. Pastikan email belum terdaftar.");
        } finally {
            setIsAdding(false);
        }
    };

    // --- FUNGSI EDIT PROFIL SALESMAN ---
    const openEditModal = (salesman) => {
        setEditFormData({
            id: salesman.id,
            nama_lengkap: salesman.nama_lengkap || salesman.name,
            email: salesman.email,
            password: '' // Kosongkan agar aman, hanya diisi jika ingin diganti
        });
        setShowEditModal(true);
    };

    const closeEditModal = () => {
        setShowEditModal(false);
        setEditFormData({ id: '', nama_lengkap: '', email: '', password: '' });
    };

    const handleEditSalesman = async (e) => {
        e.preventDefault();
        setIsEditing(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.put(`http://localhost:8000/api/salesman/${editFormData.id}`, editFormData, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            alert('Profil Salesman berhasil diperbarui!');
            closeEditModal();
            fetchSalesmen(); 
        } catch (error) {
            console.error("Gagal memperbarui salesman:", error);
            alert("Gagal memperbarui salesman. Email mungkin sudah dipakai.");
        } finally {
            setIsEditing(false);
        }
    };

    const filteredSalesmen = salesmen.filter((salesman) => {
        const searchLower = searchTerm.toLowerCase();
        const nama = salesman.nama_lengkap || salesman.name || '';
        return (
            nama.toLowerCase().includes(searchLower) ||
            (salesman.email && salesman.email.toLowerCase().includes(searchLower))
        );
    });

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
                    <h2 className="fw-bold text-dark mb-0">Master Salesman</h2>
                    <p className="text-muted mt-1 mb-0">Kelola data tenaga penjualan dan atur target operasional bulanan.</p>
                </div>
                <button 
                    className="btn btn-primary px-4 py-2 fw-bold shadow-sm"
                    style={{ borderRadius: '8px' }}
                    onClick={() => setShowAddModal(true)}
                >
                    <i className="bi bi-plus-circle me-2"></i>Tambah Salesman
                </button>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
                    <h5 className="fw-bold text-dark mb-3 mb-md-0">Daftar Salesman</h5>
                    <div style={{ width: '100%', maxWidth: '350px' }}>
                        <input
                            type="text"
                            className="form-control bg-light rounded-pill px-4"
                            placeholder="Cari nama atau email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="py-3 text-secondary">Nama Lengkap</th>
                                <th className="py-3 text-secondary">Email</th>
                                <th className="py-3 text-secondary text-center">Target (Unit Barang)</th>
                                <th className="py-3 text-secondary text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSalesmen.length > 0 ? (
                                filteredSalesmen.map((salesman) => {
                                    const target = salesman.target_bulanan || 0;
                                    const pencapaian = salesman.total_pencapaian || 0;
                                    let persentase = 0;
                                    
                                    if (target > 0) {
                                        persentase = (pencapaian / target) * 100;
                                        if (persentase > 100) persentase = 100; 
                                    }

                                    return (
                                        <tr key={salesman.id}>
                                            <td className="py-3 fw-bold text-dark align-middle">
                                                <i className="bi bi-person-badge me-2 text-primary"></i>
                                                {salesman.nama_lengkap || salesman.name}
                                                <small className="d-block text-muted fw-normal ms-4" style={{ fontSize: '12px' }}>
                                                    {salesman.email}
                                                </small>
                                            </td>
                                            <td className="py-3 align-middle text-muted">
                                                {salesman.email}
                                            </td>
                                            <td className="py-3 align-middle">
                                                {target > 0 ? (
                                                    <div>
                                                        <div className="d-flex justify-content-between mb-1" style={{ fontSize: '13px' }}>
                                                            <span className="fw-bold text-dark">Rp {pencapaian.toLocaleString('id-ID')}</span>
                                                            <span className="text-muted">Target: Rp {target.toLocaleString('id-ID')}</span>
                                                        </div>
                                                        <div className="progress" style={{ height: '8px' }}>
                                                            <div 
                                                                className={`progress-bar ${persentase === 100 ? 'bg-success' : 'bg-primary'}`} 
                                                                role="progressbar" 
                                                                style={{ width: `${persentase}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="text-center">
                                                        <span className="badge bg-light text-secondary border">Target Belum Diatur</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3 align-middle" style={{ width: '180px' }}>
                                                {/* TOMBOL AKSI DITATA VERTIKAL AGAR RAPI */}
                                                <div className="d-flex flex-column gap-2">
                                                    <button 
                                                        onClick={() => openEditModal(salesman)} 
                                                        className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-bold"
                                                    >
                                                        <i className="bi bi-pencil-square me-1"></i> Edit Profil
                                                    </button>
                                                    <button 
                                                        onClick={() => openTargetModal(salesman)} 
                                                        className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
                                                    >
                                                        <i className="bi bi-bullseye me-1"></i> Edit Target
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="4" className="text-center py-4 text-muted">
                                        {searchTerm ? 'Pencarian tidak menemukan hasil.' : 'Belum ada data tenaga penjualan.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL EDIT PROFIL --- */}
            {showEditModal && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="modal-header bg-secondary text-white border-bottom-0 pb-3">
                                <h5 className="modal-title fw-bold">Edit Profil Salesman</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={closeEditModal}></button>
                            </div>
                            <form onSubmit={handleEditSalesman}>
                                <div className="modal-body p-4 bg-light">
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Nama Lengkap</label>
                                        <input 
                                            type="text" className="form-control" 
                                            value={editFormData.nama_lengkap} 
                                            onChange={(e) => setEditFormData({...editFormData, nama_lengkap: e.target.value})} required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Email</label>
                                        <input 
                                            type="email" className="form-control" 
                                            value={editFormData.email} 
                                            onChange={(e) => setEditFormData({...editFormData, email: e.target.value})} required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Password Baru</label>
                                        <input 
                                            type="password" className="form-control" placeholder="(Opsional) Kosongkan jika tidak diganti"
                                            value={editFormData.password} 
                                            onChange={(e) => setEditFormData({...editFormData, password: e.target.value})} 
                                            minLength="6"
                                        />
                                        <small className="text-muted d-block mt-1">Hanya diisi jika Anda ingin mereset password pengguna ini.</small>
                                    </div>
                                </div>
                                <div className="modal-footer bg-light border-top-0 pt-0">
                                    <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={closeEditModal} disabled={isEditing}>Batal</button>
                                    <button type="submit" className="btn btn-primary rounded-pill px-4" disabled={isEditing}>
                                        {isEditing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL EDIT TARGET --- */}
            {showModal && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="modal-header bg-primary text-white border-bottom-0 pb-3">
                                <h5 className="modal-title fw-bold">Atur Target Penjualan</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
                            </div>
                            <form onSubmit={saveTarget}>
                                <div className="modal-body p-4 bg-light">
                                    <div className="mb-3">
                                        <label className="form-label text-muted fw-bold small">NAMA SALESMAN</label>
                                        <input type="text" className="form-control bg-white" value={selectedSalesman?.nama_lengkap || selectedSalesman?.name} disabled />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Nominal Target Penjualan (Rp)</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light fw-bold text-muted">Rp</span>
                                            <input 
                                                type="number" className="form-control form-control-lg" placeholder="Contoh: 15000000"
                                                value={targetInput} onChange={(e) => setTargetInput(e.target.value)} required min="1"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-light border-top-0 pt-0">
                                    <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={closeModal} disabled={isSaving}>Batal</button>
                                    <button type="submit" className="btn btn-primary rounded-pill px-4" disabled={isSaving}>
                                        {isSaving ? 'Menyimpan...' : 'Simpan Target'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL BARU: TAMBAH SALESMAN --- */}
            {showAddModal && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="modal-header bg-success text-white border-bottom-0 pb-3">
                                <h5 className="modal-title fw-bold">Tambah Salesman Baru</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={closeAddModal}></button>
                            </div>
                            <form onSubmit={handleTambahSalesman}>
                                <div className="modal-body p-4 bg-light">
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Nama Lengkap</label>
                                        <input 
                                            type="text" className="form-control" placeholder="Masukkan nama..."
                                            value={formData.nama_lengkap} onChange={(e) => setFormData({...formData, nama_lengkap: e.target.value})} required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Email</label>
                                        <input 
                                            type="email" className="form-control" placeholder="salesman@xyz.com"
                                            value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Password Awal</label>
                                        <input 
                                            type="password" className="form-control" placeholder="Minimal 6 karakter"
                                            value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required minLength="6"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-dark fw-bold">Target Bulanan Awal (Rp)</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light fw-bold text-muted">Rp</span>
                                            <input 
                                                type="number" className="form-control" placeholder="Contoh: 10000000"
                                                value={formData.target_bulanan} onChange={(e) => setFormData({...formData, target_bulanan: e.target.value})} required min="0"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-light border-top-0 pt-0">
                                    <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={closeAddModal} disabled={isAdding}>Batal</button>
                                    <button type="submit" className="btn btn-success rounded-pill px-4" disabled={isAdding}>
                                        {isAdding ? 'Menyimpan...' : 'Simpan Data'}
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

export default MasterSalesman;