import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import 'bootstrap/dist/css/bootstrap.min.css';

const InputStok = () => {
    const [produkList, setProdukList] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const navigate = useNavigate();

    // 1. STATE DIPERBARUI: Tambah 'satuan', 'isi_per_kardus', dan ubah 'jumlah' jadi 'jumlah_input'
    const [formData, setFormData] = useState({
        id_produk: '',
        jumlah_input: '',
        satuan: 'unit', // Default pilihan adalah eceran (unit)
        isi_per_kardus: 1, 
        keterangan: 'Penambahan stok dari supplier (Web Admin)'
    });

    useEffect(() => {
        const fetchProduk = async () => {
            try {
                const token = localStorage.getItem('access_token');
                const response = await axios.get('http://localhost:8000/api/produk', {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });
                
                // 2. FETCH DIPERBARUI: Sisipkan data isi_per_kardus dari database
                const options = response.data.map(item => ({
                    value: item.id,
                    label: `[${item.sku}] - ${item.nama_produk}`,
                    isi_per_kardus: item.isi_per_kardus || 1 // Tarik data konversi
                }));
                setProdukList(options);
            } catch (error) {
                console.error("Gagal memuat daftar produk:", error);
            }
        };
        fetchProduk();
    }, []);

    // 3. FUNGSI BARU: Menangkap ID barang sekaligus nilai konversinya
    const handleSelectChange = (selectedOption) => {
        setFormData({
            ...formData, 
            id_produk: selectedOption.value,
            isi_per_kardus: selectedOption.isi_per_kardus 
        });
    };

    const handleSimpan = async (e) => {
        e.preventDefault();
        if (!formData.id_produk) {
            alert("Silakan pilih produk terlebih dahulu!");
            return;
        }

        setIsSaving(true);
        try {
            const token = localStorage.getItem('access_token');
            
            // 4. LOGIKA KONVERSI: Jika pilih kardus, kalikan input dengan isi per kardus
            const finalQty = formData.satuan === 'kardus' 
                ? parseInt(formData.jumlah_input) * parseInt(formData.isi_per_kardus)
                : parseInt(formData.jumlah_input);

            await axios.post('http://localhost:8000/api/produk/mutasi', {
                id_produk: formData.id_produk,
                jenis_mutasi: 'masuk',
                jumlah: finalQty, // Kirim hasil konversi (selalu berupa total unit)
                // Tambahkan info ke keterangan agar admin tahu histori aslinya
                keterangan: formData.keterangan + ` (Input asli: ${formData.jumlah_input} ${formData.satuan})`
            }, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });

            alert(`Sukses! ${finalQty} unit barang berhasil ditambahkan ke gudang.`);
            navigate('/pantauan-stok'); // Pastikan route ini sesuai dengan aplikasi Anda
        } catch (error) {
            alert(`Gagal: ${error.response?.data?.message || "Terjadi kesalahan."}`);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <div className="mb-4 mt-2">
                <h2 className="fw-bold text-dark mb-0">Input Stok Masuk</h2>
                <p className="text-muted mt-1">Pencatatan penambahan stok fisik barang dari supplier.</p>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white" style={{ maxWidth: '600px' }}>
                <form onSubmit={handleSimpan}>
                    
                    {/* DROPDOWN BARANG */}
                    <div className="mb-4">
                        <label className="form-label text-dark fw-bold">Pilih Produk / Barang</label>
                        <Select 
                            options={produkList}
                            placeholder="Cari atau pilih barang..."
                            isSearchable={true}
                            onChange={handleSelectChange} // Panggil fungsi baru
                            classNamePrefix="select"
                        />
                    </div>

                    {/* PILIHAN METODE SATUAN (UNIT / KARDUS) */}
                    <div className="mb-4">
                        <label className="form-label text-dark fw-bold d-block">Metode Input Satuan</label>
                        <div className="btn-group w-100" role="group">
                            <input type="radio" className="btn-check" name="satuan" id="satuanUnit" 
                                checked={formData.satuan === 'unit'} 
                                onChange={() => setFormData({...formData, satuan: 'unit'})} 
                            />
                            <label className="btn btn-outline-primary fw-bold" htmlFor="satuanUnit">Per Unit (Eceran)</label>

                            <input type="radio" className="btn-check" name="satuan" id="satuanKardus" 
                                checked={formData.satuan === 'kardus'} 
                                onChange={() => setFormData({...formData, satuan: 'kardus'})} 
                            />
                            <label className="btn btn-outline-primary fw-bold" htmlFor="satuanKardus">Per Kardus</label>
                        </div>
                        
                        {/* Menampilkan teks bantuan konversi jika pilih kardus */}
                        {formData.satuan === 'kardus' && formData.id_produk && (
                            <small className="text-success mt-2 d-block fw-bold">
                                <i className="bi bi-info-circle-fill me-1"></i>
                                Sistem akan otomatis mengalikan: {formData.jumlah_input || 0} Kardus x {formData.isi_per_kardus} Unit
                            </small>
                        )}
                    </div>

                    {/* INPUT JUMLAH */}
                    <div className="mb-4">
                        <label className="form-label text-dark fw-bold">
                            Jumlah Masuk <span className="text-primary">({formData.satuan === 'kardus' ? 'Dalam Kardus' : 'Dalam Unit'})</span>
                        </label>
                        <input 
                            type="number" className="form-control form-control-lg bg-light" 
                            placeholder={formData.satuan === 'kardus' ? 'Berapa kardus?' : 'Berapa unit?'}
                            value={formData.jumlah_input} 
                            onChange={(e) => setFormData({...formData, jumlah_input: e.target.value})} 
                            required min="1"
                        />
                    </div>

                    <button type="submit" className="btn btn-success w-100 py-3 fw-bold" disabled={isSaving}>
                        {isSaving ? 'Menyimpan...' : 'Simpan & Update Stok Gudang'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default InputStok;