import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Select from 'react-select'; 
import 'bootstrap/dist/css/bootstrap.min.css';

export default function RiwayatTransaksi() {
    const [riwayat, setRiwayat] = useState([]);
    const [tokoList, setTokoList] = useState([]);
    const [produkList, setProdukList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [formData, setFormData] = useState({ id_toko: '', id_produk: '', qty: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState({ text: '', isError: false });
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // 1. TAMBAHAN STATE UNTUK PENCARIAN
    const [searchTerm, setSearchTerm] = useState('');

    const getAuthHeader = () => {
        const token = localStorage.getItem('access_token');
        return { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } };
    };

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const config = getAuthHeader();
            const [resRiwayat, resToko, resProduk] = await Promise.all([
                axios.get('http://localhost:8000/api/transaksi', config),
                axios.get('http://localhost:8000/api/toko', config),
                axios.get('http://localhost:8000/api/produk', config)
            ]);
            
            setRiwayat(Array.isArray(resRiwayat.data) ? resRiwayat.data : resRiwayat.data.data || []);
            setTokoList(Array.isArray(resToko.data) ? resToko.data : resToko.data.data || []);
            setProdukList(Array.isArray(resProduk.data) ? resProduk.data : resProduk.data.data || []);
        } catch (error) {
            console.error("Gagal menarik data:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleRunKMeans = async () => {
        if (window.confirm('Mulai analisis AI untuk mengelompokkan ulang seluruh toko? (Pastikan minimal ada 3 toko yang sudah bertransaksi)')) {
            setIsAnalyzing(true);
            setMessage({ text: '', isError: false });
            
            try {
                const config = getAuthHeader();
                const response = await axios.post('http://localhost:8000/api/toko/clustering', {}, config);
                setMessage({ text: response.data.message || 'AI K-Means berhasil dijalankan!', isError: false });
                fetchData(); 
            } catch (error) {
                console.error(error);
                setMessage({ text: 'Gagal menjalankan K-Means. Pastikan minimal 3 toko sudah memiliki riwayat transaksi!', isError: true });
            } finally {
                setIsAnalyzing(false);
            }
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!formData.id_toko || !formData.id_produk || !formData.qty) {
            setMessage({ text: 'Semua kolom wajib diisi!', isError: true });
            return;
        }

        setIsSubmitting(true);
        setMessage({ text: '', isError: false });

        const payload = {
            id_toko: formData.id_toko,
            keranjang: [ { id_produk: formData.id_produk, qty: formData.qty } ]
        };

        try {
            const config = getAuthHeader();
            await axios.post('http://localhost:8000/api/transaksi', payload, config);
            setMessage({ text: 'Transaksi berhasil ditambahkan!', isError: false });
            setFormData({ id_toko: '', id_produk: '', qty: '' }); // Reset form
            fetchData(); 
        } catch (error) {
            console.error('Response Error dari Laravel:', error.response || error);
            const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Gagal menambah transaksi stok.';
            setMessage({ text: `Gagal: ${errorMsg}`, isError: true });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id_nota) => {
        if (window.confirm(`Yakin ingin menghapus transaksi (ID: ${id_nota}) ini?`)) {
            try {
                const config = getAuthHeader();
                await axios.delete(`http://localhost:8000/api/transaksi/${id_nota}`, config);
                fetchData();
            } catch (error) {
                console.error('Gagal menghapus data transaksi:', error);
                alert('Gagal menghapus data transaksi.');
            }
        }
    };

    const tokoOptions = tokoList.map(toko => ({
        value: toko.id_toko || toko.id,
        label: toko.nama_toko || 'Tanpa Nama'
    }));

    const produkOptions = produkList.map(prod => ({
        value: prod.id,
        label: `${prod.sku ? `[${prod.sku}] ` : ''}${prod.nama_produk || 'Tanpa Nama'}`
    }));

    const customSelectStyles = {
        control: (provided) => ({
            ...provided,
            backgroundColor: '#f8f9fa',
            borderColor: '#dee2e6',
            padding: '2px',
            boxShadow: 'none',
            '&:hover': { borderColor: '#adb5bd' }
        })
    };

    // 2. LOGIKA FILTER PENCARIAN
    // Menyaring data riwayat berdasarkan input pencarian (Toko, Barang, atau Nota)
    const filteredRiwayat = riwayat.filter((item) => {
        const searchLower = searchTerm.toLowerCase();
        return (
            (item.nama_toko && item.nama_toko.toLowerCase().includes(searchLower)) ||
            (item.nama_barang && item.nama_barang.toLowerCase().includes(searchLower)) ||
            (item.id_nota && String(item.id_nota).toLowerCase().includes(searchLower)) ||
            (`INV-${item.id_nota}`.toLowerCase().includes(searchLower))
        );
    });

    return (
        <div>
            <div className="mb-4 mt-2">
                <h2 className="fw-bold text-dark mb-0">Riwayat Barang Keluar</h2>
                <p className="text-muted mt-1">Log aktivitas transaksi dan pemotongan stok (Mode Admin)</p>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold text-dark mb-0">+ Buat Transaksi Manual</h5>
                    <button 
                        type="button" 
                        className="btn btn-primary fw-bold" 
                        style={{ backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' }} 
                        onClick={handleRunKMeans} 
                        disabled={isAnalyzing}
                    >
                        {isAnalyzing ? 'Analisis...' : 'Jalankan AI K-Means'}
                    </button>
                </div>
                
                {message.text && (
                    <div className={`alert ${message.isError ? 'alert-danger' : 'alert-success'} py-2`} role="alert">
                        {message.text}
                    </div>
                )}
                
                <form onSubmit={handleCreate}>
                    <div className="row g-3 align-items-end">
                        <div className="col-md-4">
                            <label className="form-label text-dark fw-bold">Toko Tujuan</label>
                            <Select 
                                options={tokoOptions}
                                styles={customSelectStyles}
                                placeholder="-- Cari / Pilih Toko --"
                                isClearable
                                value={tokoOptions.find(opt => opt.value === formData.id_toko) || null}
                                onChange={(selectedOption) => setFormData({...formData, id_toko: selectedOption ? selectedOption.value : ''})}
                            />
                        </div>
                        <div className="col-md-5">
                            <label className="form-label text-dark fw-bold">Pilih Produk</label>
                            <Select 
                                options={produkOptions}
                                styles={customSelectStyles}
                                placeholder="-- Cari / Pilih Barang --"
                                isClearable
                                value={produkOptions.find(opt => opt.value === formData.id_produk) || null}
                                onChange={(selectedOption) => setFormData({...formData, id_produk: selectedOption ? selectedOption.value : ''})}
                            />
                        </div>
                        <div className="col-md-1">
                            <label className="form-label text-dark fw-bold">Qty</label>
                            <input 
                                type="number" 
                                className="form-control bg-light" 
                                min="1" 
                                value={formData.qty} 
                                onChange={(e) => setFormData({...formData, qty: e.target.value})} 
                            />
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-primary fw-bold w-100" disabled={isSubmitting}>
                                {isSubmitting ? 'Loading...' : 'Simpan'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* --- TABEL READ & DELETE --- */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                
                {/* 3. TAMPILAN SEARCH BAR */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
                    <h5 className="fw-bold text-dark mb-3 mb-md-0">Daftar Transaksi</h5>
                    <div style={{ width: '100%', maxWidth: '350px' }}>
                        <input 
                            type="text" 
                            className="form-control bg-light rounded-pill px-4" 
                            placeholder="Cari toko, barang, atau INV..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">
                    {isLoading ? (
                        <div className="text-center py-4 text-muted">Memuat riwayat transaksi...</div>
                    ) : (
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="py-3 text-secondary">Waktu Keluar</th>
                                    <th className="py-3 text-secondary">ID Nota</th>
                                    <th className="py-3 text-secondary">Nama Toko</th>
                                    <th className="py-3 text-secondary">Nama Barang</th>
                                    <th className="py-3 text-secondary text-center">Qty Keluar</th>
                                    <th className="py-3 text-secondary text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* 4. MENGGUNAKAN FILTERED DATA */}
                                {filteredRiwayat.length > 0 ? (
                                    filteredRiwayat.map((item, index) => (
                                        <tr key={index}>
                                            <td className="py-3 text-muted">
                                                {item.waktu ? new Date(item.waktu).toLocaleString('id-ID') : '-'}
                                            </td>
                                            <td className="py-3 fw-bold text-success">
                                                INV-{item.id_nota}
                                            </td>
                                            <td className="py-3 fw-bold text-dark">
                                                {item.nama_toko}
                                            </td>
                                            <td className="py-3">
                                                {item.nama_barang}
                                            </td>
                                            <td className="py-3 text-center">
                                                <span className="badge bg-danger text-white rounded-pill px-3 py-2">
                                                    {item.qty_keluar} Unit
                                                </span>
                                            </td>
                                            <td className="py-3 text-center">
                                                <button 
                                                    onClick={() => handleDelete(item.id_nota)} 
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
                                            {searchTerm ? 'Pencarian tidak menemukan hasil yang sesuai.' : 'Belum ada riwayat transaksi barang keluar.'}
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