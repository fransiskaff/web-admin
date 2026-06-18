import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const Dashboard = () => {
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    // --- STATE UNTUK GRAFIK AREA ---
    const [dataArea, setDataArea] = useState([]);
    const [loadingArea, setLoadingArea] = useState(true);

    // --- STATE UNTUK MODAL DETAIL ---
    const [showModal, setShowModal] = useState(false);
    const [selectedNota, setSelectedNota] = useState(null);
    const [detailItems, setDetailItems] = useState([]);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('access_token'); 

            const response = await axios.get('http://localhost:8000/api/dashboard-summary', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            setData(response.data.data);
            setLoading(false);
        } catch (err) {
            console.error("Gagal mengambil data dashboard:", err);
            setLoading(false);
        }
    };

    const fetchAnalitikArea = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await axios.get('http://localhost:8000/api/dashboard/penjualan-area', {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            
            setDataArea(res.data);
        } catch (error) {
            console.error("Gagal menarik data grafik area:", error);
        } finally {
            setLoadingArea(false);
        }
    };

    useEffect(() => {
        fetchData();
        fetchAnalitikArea();
    }, []);

    const openDetail = async (id_nota) => {
        setShowModal(true);
        setSelectedNota(id_nota);
        setLoadingDetail(true);
        try {
            const token = localStorage.getItem('access_token');

            const response = await axios.get('http://localhost:8000/api/transaksi', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });
            
            const filteredData = response.data.filter(item => item.id_nota === id_nota);
            setDetailItems(filteredData);
        } catch (error) {
            console.error("Gagal menarik detail:", error);
        } finally {
            setLoadingDetail(false);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setDetailItems([]);
    };

    const formatRupiah = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(value);
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }
    
    // --- JARING PENGAMAN ---
    if (!data) {
        return (
            <div className="d-flex justify-content-center align-items-center w-100" style={{ minHeight: '80vh' }}>
                <div className="text-center text-danger">
                    <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: '4rem' }}></i>
                    <h3 className="fw-bold mt-3">Gagal Memuat Data Server</h3>
                    <p className="text-muted">Terjadi kesalahan pada backend Laravel Anda.</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-4 mt-2">
                <h2 className="fw-bold text-dark mb-0">Ringkasan Sistem</h2>
                <p className="text-muted mt-1">Pantau performa operasional dan stok barang Anda hari ini.</p>
            </div>

            {/* --- BARIS 1: KARTU METRIK --- */}
            <div className="row g-4 mb-4">
                <div className="col-12 col-md-6 col-xl-3">
                    <div className="card bg-primary text-white border-0 shadow-sm h-100 rounded-4 position-relative overflow-hidden">
                        <div className="card-body p-4 position-relative" style={{ zIndex: 2 }}>
                            <small className="opacity-75 fw-bold text-uppercase" style={{ letterSpacing: '1px' }}>Total Transaksi</small>
                            <h3 className="fw-bold mb-0 mt-2 text-break">
                                {data.statistik.total_transaksi} <span className="fs-6 fw-normal">Pesanan</span>
                            </h3>
                        </div>
                        <i className="bi bi-cart-check position-absolute text-white opacity-25" style={{ fontSize: '5rem', bottom: '-15px', right: '-5px', zIndex: 1 }}></i>
                    </div>
                </div>
                <div className="col-12 col-md-6 col-xl-3">
                    <div className="card bg-success text-white border-0 shadow-sm h-100 rounded-4 position-relative overflow-hidden">
                        <div className="card-body p-4 position-relative" style={{ zIndex: 2 }}>
                            <small className="opacity-75 fw-bold text-uppercase" style={{ letterSpacing: '1px' }}>Total Stok</small>
                            <h3 className="fw-bold mb-0 mt-2 text-break">{data.statistik.total_stok} <span className="fs-6 fw-normal">Unit</span></h3>
                        </div>
                        <i className="bi bi-box-seam position-absolute text-white opacity-25" style={{ fontSize: '5rem', bottom: '-15px', right: '-5px', zIndex: 1 }}></i>
                    </div>
                </div>
                <div className="col-12 col-md-6 col-xl-3">
                    <div className="card bg-warning text-dark border-0 shadow-sm h-100 rounded-4 position-relative overflow-hidden">
                        <div className="card-body p-4 position-relative" style={{ zIndex: 2 }}>
                            <small className="opacity-75 fw-bold text-uppercase" style={{ letterSpacing: '1px' }}>Stok Menipis</small>
                            <h3 className="fw-bold mb-0 mt-2 text-break">{data.statistik.stok_menipis} <span className="fs-6 fw-normal">Item</span></h3>
                        </div>
                        <i className="bi bi-exclamation-triangle position-absolute text-dark opacity-25" style={{ fontSize: '5rem', bottom: '-15px', right: '-5px', zIndex: 1 }}></i>
                    </div>
                </div>
                <div className="col-12 col-md-6 col-xl-3">
                    <div className="card bg-info text-dark border-0 shadow-sm h-100 rounded-4 position-relative overflow-hidden">
                        <div className="card-body p-4 position-relative" style={{ zIndex: 2 }}>
                            <small className="opacity-75 fw-bold text-uppercase" style={{ letterSpacing: '1px' }}>Salesman Aktif</small>
                            <h3 className="fw-bold mb-0 mt-2 text-break">{data.statistik.salesman_aktif} <span className="fs-6 fw-normal">Orang</span></h3>
                        </div>
                        <i className="bi bi-people position-absolute text-dark opacity-25" style={{ fontSize: '5rem', bottom: '-15px', right: '-5px', zIndex: 1 }}></i>
                    </div>
                </div>
            </div>

            {/* --- BARIS 2: GRAFIK PENJUALAN PER AREA --- */}
            <div className="row mb-4 g-4">
                <div className="col-12 col-xl-8">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold text-dark mb-0">
                                <i className="bi bi-bar-chart-fill me-2 text-primary"></i>
                                Distribusi Penjualan per Area
                            </h5>
                        </div>

                        {loadingArea ? (
                            <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
                                <div className="spinner-border text-primary" role="status"></div>
                            </div>
                        ) : dataArea.length > 0 ? (
                            <div style={{ width: '100%', height: '350px' }}>
                                <ResponsiveContainer>
                                    <BarChart
                                        data={dataArea}
                                        margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                                        <XAxis 
                                            dataKey="area" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#6c757d', fontSize: 12 }} 
                                        />
                                        <YAxis 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#6c757d', fontSize: 12 }}
                                            tickFormatter={(value) => `Rp ${value / 1000000}M`}
                                        />
                                        <Tooltip 
                                            formatter={(value) => [formatRupiah(value), "Total Penjualan"]}
                                            cursor={{ fill: '#f8f9fa' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px' }}/>
                                        <Bar 
                                            dataKey="total_penjualan" 
                                            name="Pendapatan (Rp)" 
                                            fill="#8b5cf6" 
                                            radius={[6, 6, 0, 0]} 
                                            barSize={40}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="d-flex justify-content-center align-items-center text-muted" style={{ height: '300px' }}>
                                Belum ada data transaksi untuk ditampilkan.
                            </div>
                        )}
                    </div>
                </div>

                <div className="col-12 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                        <h5 className="fw-bold text-dark mb-3">
                            <i className="bi bi-lightbulb-fill me-2 text-warning"></i>
                            Analisis Penjualan
                        </h5>
                        <p className="text-muted small lh-lg">
                            Grafik distribusi ini memetakan total nilai transaksi berdasarkan pembagian area operasional toko mitra. 
                        </p>
                        <p className="text-muted small lh-lg mb-0">
                            Data visual ini dapat Anda kombinasikan dengan <strong>Hasil Klasterisasi K-Means</strong> untuk mengidentifikasi area dengan daya beli tertinggi, sehingga penyusunan strategi distribusi stok dan target penawaran salesman menjadi lebih terarah.
                        </p>
                    </div>
                </div>
            </div>

            {/* --- BARIS 3: TABEL TRANSAKSI TERBARU --- */}
            <div className="row mb-5">
                <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold m-0 text-dark">
                                <i className="bi bi-clock-history me-2 text-primary"></i>Transaksi Terbaru
                            </h5>
                            <button onClick={() => navigate('/riwayat')} className="btn btn-sm btn-outline-primary px-3 rounded-pill fw-bold">
                                Lihat Semua
                            </button>
                        </div>
                        
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th className="py-3 text-secondary">ID Nota</th>
                                        <th className="py-3 text-secondary">Nama Salesman</th>
                                        <th className="py-3 text-secondary">Total Barang Keluar</th>
                                        <th className="py-3 text-secondary text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.transaksi_terbaru.length > 0 ? (
                                        data.transaksi_terbaru.map((t, i) => (
                                            <tr key={i}>
                                                <td className="py-3 fw-bold text-success">INV-{t.id_nota}</td>
                                                <td className="py-3 fw-semibold text-dark">
                                                    <i className="bi bi-person-circle me-2 text-secondary"></i>{t.nama_salesman}
                                                </td>
                                                <td className="py-3 fw-bold text-dark">{t.total_item} Item</td>
                                                <td className="py-3 text-center">
                                                    <button onClick={() => openDetail(t.id_nota)} className="btn btn-sm btn-light border shadow-sm rounded-3">
                                                        Detail
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-4 text-muted">Belum ada transaksi hari ini.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- JENDELA POP-UP (MODAL) DETAIL TRANSAKSI --- */}
            {showModal && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="modal-header bg-primary text-white border-bottom-0 pb-3">
                                <h5 className="modal-title fw-bold">Rincian Barang (INV-{selectedNota})</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
                            </div>
                            <div className="modal-body p-4 bg-light">
                                {loadingDetail ? (
                                    <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
                                ) : detailItems.length > 0 ? (
                                    <div>
                                        <div className="mb-3 p-3 bg-white border rounded-3 shadow-sm">
                                            <small className="text-muted d-block mb-1">Dikirim ke Toko:</small>
                                            <span className="fw-bold fs-5 text-dark">{detailItems[0].nama_toko}</span>
                                        </div>
                                        <table className="table table-bordered table-hover mb-0 bg-white shadow-sm">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Nama Barang</th>
                                                    <th className="text-center" style={{ width: '80px' }}>Qty</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {detailItems.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td className="align-middle">{item.nama_barang}</td>
                                                        <td className="text-center align-middle fw-bold">{item.qty_keluar}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center text-muted my-4">
                                        <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                                        Detail barang tidak ditemukan.
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer bg-light border-top-0 pt-0">
                                <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={closeModal}>Tutup</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* --- AKHIR MODAL --- */}
        </div>
    );
};

export default Dashboard;