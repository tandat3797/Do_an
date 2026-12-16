
import { useState , useEffect } from "react";
import axios from "axios";

function Register() {

    const formRegister = {
        name: "",
        email: "",
        password: "",
        phone: "",
        address: "",
        id_country: "",
    };
    const [form, setForm] = useState(formRegister);
    const [avatar, setAvatar] = useState(null);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [countries, setCountries] = useState([]);
    const [preview, setPreview] = useState("");

    // Lấy danh sách quốc gia từ Backend
    useEffect(() => {
        const fetchCountries = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/admin/country/list"
                );
                setCountries(response.data.data ?? response.data);
            } catch (error) {
                console.error("Lỗi lấy quốc gia:", error);
            }
        };

        fetchCountries();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((state) => ({
            ...state,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault()

        const newErrors = {};
        
        if (!form.name.trim()) {
            newErrors.name = "Vui lòng nhập họ và tên";
        }

        if (!form.email.trim()) {
            newErrors.email = "Vui lòng nhập email";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ) {
            newErrors.email = "Email không hợp lệ";
        }

        if (!form.password) {
            newErrors.password = "Vui lòng nhập mật khẩu";
        } else if (form.password.length < 8) {
            newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
        }

        if (!form.phone.trim()) {
            newErrors.phone = "Vui lòng nhập số điện thoại";
        }

        if (!form.address.trim()) {
            newErrors.address = "Vui lòng nhập địa chỉ";
        }

        if (!form.id_country.trim()) {
            newErrors.id_country = "Vui lòng nhập quốc gia";
        }

        if (!avatar) {
            newErrors.avatar = "Vui lòng chọn ảnh đại diện";
        } else {
            const validTypes = ["image/png", "image/jpeg", "image/jpg"];
            if (!validTypes.includes(avatar.type)) {
                newErrors.avatar = "File phải là png, jpg, jpeg";
            } else if (avatar.size > 1024 * 1024) {
                newErrors.avatar = "File quá lớn (tối đa 1MB)";
            }
        }

        // 2. Kiểm tra nếu có bất kỳ lỗi nào thì dừng lại và hiển thị lỗi
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        // Nếu không có lỗi thì xóa thông báo lỗi
        setErrors({});
        // Bắt đầu trạng thái loading
        setLoading(true)

        // 3. Đóng gói dữ liệu bằng FormData để gửi file
        const formData = new FormData();
        formData.append("name", form.name);
        formData.append("email", form.email);
        formData.append("password", form.password);
        formData.append("phone", form.phone);
        formData.append("address", form.address);
        formData.append("id_country", form.id_country);
        formData.append("avatar", avatar);

        axios.post("http://localhost:5000/api/admin/user/register", formData, {
            headers: {
                "Content-Type": "multipart/form-data", 
            }
        })
        .then((response) => {
            console.log("Đăng ký thành công:", response.data);
            setMessage("Đăng ký thành công!");
            setSuccess(true);
        })
        .catch((error) => {
            console.error("Lỗi đăng ký:", error);
            setMessage("Đăng ký thất bại, Email đã bị trùng lặp !");
            setSuccess(false);
        })
        .finally(() => {
            setLoading(false)
        })
    };
    
    return (

            <div className="register-box">
                <div className="logo text-center">
                    <img
                        src="https://img.icons8.com/color/96/000000/add-user-group-man-man.png"
                        alt="Logo"
                    />
                    <h3 className="text-success">Create Account</h3>
                </div>

                {message && (
                    <div
                        className={`alert ${
                            success ? "alert-success" : "alert-danger"
                        }`}
                        role="alert"
                    >
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="name" className="form-label">
                            Full Name
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            id="name"
                            name="name"
                            placeholder="Enter full name"
                            value={form.name}
                            onChange={handleChange}
                        />
                        {errors.name && (
                            <small className="text-danger">{errors.name}</small>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">
                            Email address
                        </label>
                        <input
                            type="email"
                            className="form-control"
                            id="email"
                            name="email"
                            placeholder="Enter email"
                            value={form.email}
                            onChange={handleChange}
                        />
                        {errors.email && (
                            <small className="text-danger">{errors.email}</small>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">
                            Password
                        </label>
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password"
                            placeholder="Password"
                            value={form.password}
                            onChange={handleChange}
                        />
                        {errors.password && (
                            <small className="text-danger">
                                {errors.password}
                            </small>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="phone" className="form-label">
                            Phone
                        </label>
                        <input
                            type="tel"
                            className="form-control"
                            id="phone"
                            name="phone"
                            placeholder="Phone"
                            value={form.phone}
                            onChange={handleChange}
                        />
                        {errors.phone && (
                            <small className="text-danger">{errors.phone}</small>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="address" className="form-label">
                            Address
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            id="address"
                            name="address"
                            placeholder="Address"
                            value={form.address}
                            onChange={handleChange}
                        />
                        {errors.address && (
                            <small className="text-danger">
                                {errors.address}
                            </small>
                        )}
                    </div>    

                    <div className="mb-3">
                        <label htmlFor="id_country" className="form-label">
                            Country
                        </label>

                        <select
                            className="form-select"
                            id="id_country"
                            name="id_country"
                            value={form.id_country}
                            onChange={handleChange}
                        >
                            <option value="">-- Chọn quốc gia --</option>

                            {countries.map((country) => (
                                <option key={country.id_country} value={country.id_country}>
                                    {country.id_country}
                                </option>
                            ))}
                        </select>

                        {errors.id_country && (
                            <small className="text-danger">
                                {errors.id_country}
                            </small>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="avatar" className="form-label">
                            Avatar
                        </label>

                        <input
                            type="file"
                            className="form-control"
                            id="avatar"
                            name="avatar"
                            accept="image/png,image/jpeg,image/jpg"
                            onChange={(e) => {
                                const selectedFile = e.target.files?.[0] || null;

                                setAvatar(selectedFile);

                                // Hiển thị ảnh xem trước
                                if (selectedFile) {
                                    setPreview(URL.createObjectURL(selectedFile));
                                } else {
                                    setPreview("");
                                }

                                setErrors((state) => ({
                                    ...state,
                                    avatar: "",
                                }));

                                setMessage("");
                            }}
                        />
                        {errors.avatar && (
                            <small className="text-danger">
                                {errors.avatar}
                            </small>
                        )}

                        {/* Hiển thị ảnh preview */}
                        {preview && (
                            <div className="mt-3">
                                <img
                                    src={preview}
                                    alt="Avatar Preview"
                                    style={{
                                        width: "120px",
                                        height: "120px",
                                        padding: "5px",
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-success w-100"
                        disabled={loading}
                    >
                        {loading ? "Đang đăng ký..." : "Register"}
                    </button>

                    <p className="mt-3 text-center">
                        Already have an account?{" "}
                        <a href="/member/user/login" className="text-success">
                            Login
                        </a>
                    </p>
                </form>
            </div>

    );
}

export default Register;
