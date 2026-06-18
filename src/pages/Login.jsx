import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      // 1. Menembak API Login Laravel
      const response = await axios.post('http://localhost:8000/api/login', {
        email: email,
        password: password
      });

      // 2. Menangkap Token JWT dari Laravel
      const token = response.data.access_token || response.data.token; 

      if (token) {
        // 3. Menyimpan Kunci Digital (Token) di Brankas Browser (Local Storage)
        localStorage.setItem('access_token', token);
        
        // 4. Buka Gembok dan Arahkan ke Dashboard
        navigate('/dashboard');
      } else {
        setErrorMsg('Gagal mendapatkan akses token dari server.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrorMsg('Email atau password salah, atau server sedang bermasalah.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Admin Panel</h2>
          <p style={styles.subtitle}>Sistem Monitoring & Inventori Penjualan</p>
        </div>

        {errorMsg && <div style={styles.alert}>{errorMsg}</div>}

        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email Admin</label>
            <input 
              type="email" 
              required 
              style={styles.input} 
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input 
              type="password" 
              required 
              style={styles.input} 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" style={styles.btnSubmit} disabled={isLoading}>
            {isLoading ? 'Memverifikasi...' : 'Masuk (Login)'}
          </button>
        </form>
      </div>
    </div>
  );
}

// === STYLING AREA ===
const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, sans-serif' },
  card: { backgroundColor: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', width: '100%', maxWidth: '400px' },
  header: { textAlign: 'center', marginBottom: '30px' },
  title: { margin: 0, fontSize: '28px', color: '#1f2937', fontWeight: 'bold' },
  subtitle: { margin: '5px 0 0 0', color: '#6b7280', fontSize: '14px' },
  alert: { backgroundColor: '#fee2e2', color: '#991b1b', padding: '12px', borderRadius: '6px', marginBottom: '20px', fontSize: '14px', textAlign: 'center' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  input: { padding: '12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '15px', outline: 'none' },
  btnSubmit: { backgroundColor: '#3b82f6', color: '#fff', padding: '12px', borderRadius: '6px', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }
};