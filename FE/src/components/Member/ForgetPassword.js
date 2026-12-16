import React, { useState } from 'react';
import axios from 'axios';

function ForgetPassword() {

  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(''); 
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/admin/user/forget-password', {email}) 
      setMessage(res.data.message);
      setEmail('');
    } catch (err) {
      setError(err.response.data.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="container mt-5" style={{ maxWidth: '450px' }}>
      <div className="card shadow-sm p-4">
        <h3 className="text-center mb-3">Quên mật khẩu</h3>
        <p className="text-muted text-center small">
          Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Địa chỉ Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Đang gửi...' : 'Gửi link khôi phục'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgetPassword;