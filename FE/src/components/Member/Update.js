import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

const parseImages = (avatar) => {
    if (!avatar) return [];
    if (Array.isArray(avatar)) return avatar;
    try {
        const parsed = JSON.parse(avatar);
        if (Array.isArray(parsed)) return parsed;
        return [avatar];
    } catch {
        return String(avatar)
            .includes(",")
            ? String(avatar)
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
            : [avatar]; 
    }
};
const normalizeOldImages = (avatar) =>
    parseImages(avatar)
        .map((img) => ({
            name: typeof img === "string" ? img : img?.name || img?.url,
            checked: false,
        }))
        .filter((img) => img.name);

function Update() {
    const { id } = useParams();

    const auth = JSON.parse(localStorage.getItem("auth") || "{}");

    const [inputs, setInputs] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        id_country: "",
        password: "",
        role: "member",
    });
    const initialDataRef = useRef({...setInputs})
    const fileInputRef = useRef(null);
    const [countries, setCountries] = useState([]);
    const [oldImages, setOldImages] = useState([]);
    const [avatarCheckBox, setAvatarCheckBox] = useState([]);
    const [files, setFiles] = useState([]);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Lấy danh sách quốc gia từ Backend
    useEffect(() => {
        const fetchCountries = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/admin/country/list");
                const list = response.data?.data ?? response.data ?? [];
                setCountries(Array.isArray(list) ? list : []);
            } catch (error) {
                console.error("Lỗi lấy quốc gia:", error);
            }
        };
        fetchCountries();
    }, []);

    // Lấy thông tin user theo ID
    const fetchUser = async () => {
        if (!id) {
            setMessage("Không tìm thấy ID người dùng.");
            return;
        }

        try {            
            const token = localStorage.getItem("token");
            const config = {
                headers: {
                    Authorization: 'Bearer '+ token,
                    Accept: "application/json",
                },
            };
            const response = await axios.get('http://localhost:5000/api/admin/user/show/'+ id, config);
                const user = response.data.data;
                if (!user) {
                    setMessage("Không tìm thấy dữ liệu người dùng.");
                    return;
                }
                const loadedInputs = {
                    name: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    address: user.address || "",
                    id_country: user.id_country ?? "",
                    password: "",
                    role: user.role || user.level || "member",
                }

                setInputs(loadedInputs);
                initialDataRef.current = { ...loadedInputs };
                setOldImages(normalizeOldImages(user.avatar));

                setAvatarCheckBox([]);
                setFiles([]);                
                setErrors({});
                setMessage("");
                // xóa giá trị đang lưu trong ô chọn file (input type="file"), giúp người dùng có thể chọn lại cùng một hình ảnh sau khi cập nhật.
                if (fileInputRef.current) { 
                    fileInputRef.current.value = "";
                }                
        } catch (error) {
            console.error("Lỗi lấy thông tin user:", error);
            setMessage(
                error.response?.data?.message ||
                "Không thể lấy thông tin tài khoản."
            );
        }
    }

    // Lấy thông tin user khi component được tải
    useEffect(() => {
        fetchUser();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // Cập nhật State khi nhập liệu
    const handleInput = (e) => {
        const { name, value } = e.target;
        setInputs((state) => ({
            ...state,
            [name]: value,
        }));
    };

    // Tick / bỏ tick ảnh cũ cần xóa
    const handleOldImage = (e) => {
        const { value, checked } = e.target;

        setAvatarCheckBox((state) => {
            if (checked) {
                return state.includes(value) ? state : [...state, value];
            }
            return state.filter((item) => item !== value);
        });

        setOldImages((state) =>
            state.map((item) =>
                item.name === value ? { ...item, checked } : item
            )
        );
    };

    // Chọn ảnh mới và kiểm tra giới hạn
    const handleFile = (e) => {
        const selectedFiles = Array.from(e.target.files || []);
        const remainOldImages = oldImages.filter((item) => !item.checked).length;
        const newErrors = {};

        if (remainOldImages + selectedFiles.length > 3) {
            newErrors.avatar=
                "Tổng số ảnh sau khi cập nhật không được vượt quá 3";
           
            setErrors(newErrors);
            e.target.value = "";
            return;
        }

        const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
        
        selectedFiles.forEach((item) => {
            if (!validTypes.includes(item.type)) {
                newErrors.avatar = "File phải là jpg, jpeg, png hoặc webp";
            }else if (item.size > 1024 * 1024) {
                newErrors.avatar = "File không được lớn hơn 1MB";
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            e.target.value = "";
            return;
        }

        setErrors({});
        setFiles(selectedFiles);
    };

    // Khôi phục dữ liệu ban đầu
    const handleReset = (e) => {
        e.preventDefault();

        setInputs({ ...initialDataRef.current, password: "" });
        setOldImages((state) =>
            state.map((item) => ({
                ...item,
                checked: false,
            }))
        );
        setAvatarCheckBox([]);
        setFiles([]);
        setErrors({});
        setMessage("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Gửi dữ liệu cập nhật
    const handleSubmit = async (e) => {
        e.preventDefault();

        let flag = true;
        const errorSubmit = {};

        if(inputs.name == "") {
            errorSubmit.name = "Vui lòng nhập tên";
            flag = false;
        }

        if(inputs.email == "") {
            errorSubmit.email = "Vui lòng nhập email";
            flag = false;
        }

        if(inputs.phone == "") {
            errorSubmit.phone = "Vui lòng nhập phone";
            flag = false;
        }

        if(inputs.address == "") {
            errorSubmit.address = "Vui lòng nhập address";
            flag = false;
        }

        setErrors(errorSubmit);

        if (!flag) {
            return;
        }
        const token = localStorage.getItem("token");
        const config = {
            headers: {
                Authorization: 'Bearer '+ token,
                Accept: "application/json",
            },
        };

        const formData = new FormData();
        formData.append("name", inputs.name.trim());
        formData.append("email", inputs.email.trim());
        formData.append("phone", inputs.phone.trim());
        formData.append("address", inputs.address.trim());
        formData.append("id_country", inputs.id_country);
        formData.append("role", inputs.role);

        if (inputs.password.trim()) {
            formData.append("password", inputs.password);
        }
        // Gửi ảnh mới
        files.forEach((item) => {
            formData.append("avatar[]", item);
        });
        // Gửi danh sách ảnh cũ cần xóa
        avatarCheckBox.forEach((item) => {
            formData.append("avatarCheckBox[]", item)
        })
        setSubmitting(true);
        setMessage("")

        axios.put('http://localhost:5000/api/admin/user/edit/'+ id,formData,config)
        .then((res) => { 
            if(res.data.errors){
                setErrors(res.data.errors);
            }else {
                alert("Cập nhật thành công");
                setFiles([]); // Xóa danh sách ảnh xem trước
                setOldImages((state) =>state.filter((item) => !item.checked));// Xóa danh sách ảnh cũ đã được chọn xóa
                setAvatarCheckBox([]);// Xóa danh sách checkbox
                // Tải lại thông tin user từ Backend
                axios.get('http://localhost:5000/api/admin/user/show/' + id,config)
                .then((response) => {
                    const user = response.data.data;

                    let images = [];

                    if (user.avatar) {
                        if (Array.isArray(user.avatar)) {
                            images = user.avatar;
                        } else {
                            try {
                                const parsed = JSON.parse(user.avatar);
                                images = Array.isArray(parsed)
                                    ? parsed
                                    : [user.avatar];
                            } catch {
                                images = user.avatar.includes(",")
                                    ? user.avatar.split(",").map((s) => s.trim())
                                    : [user.avatar];
                            }
                        }
                    }

                    setOldImages(
                        images.map((img) => ({
                            name: img,
                            checked: false
                        }))
                    );
                });
            }
        })
        .catch((err) => {
            console.log(err);
            if (err.response) {
                console.log(err.response.data);
                setErrors(err.response.data?.errors || {});
                setMessage(err.response.data?.message || "Cập nhật thất bại");
            } else {
                setMessage("Không thể kết nối đến Backend");
            }
        });
    };

    return (
        <div className="d-flex">
            {/* Sidebar */}
            <div className="bg-dark text-white p-3 vh-100 sidebar">
                <h2 className="text-center">Admin</h2>
                <ul className="nav flex-column mt-4">
                    <li className="nav-item">
                        <Link to="/member/dashboard" className="nav-link text-white">Dashboard</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/member/formsBlog/list" className="nav-link text-white">
                            Blog
                        </Link>
                    </li>
                    <li className="nav-item">
                        <Link to= {"/member/update/"+ auth.id} className="nav-link text-white active">
                            Forms
                        </Link>
                    </li>
                </ul>
            </div>

            {/* Main Content */}
            <div className="flex-grow-1 p-4">
                <h1 className="text-success">Forms</h1>
                {message && <div className="alert alert-danger">{message}</div>}
                
                <div className="card shadow-sm mt-4">
                    <div className="card-header bg-success text-white">
                        Edit User
                    </div>
                    <div className="card-body">

                        <form onSubmit={handleSubmit} onReset={handleReset}>
                            <div className="mb-3">
                                <label htmlFor="name" className="form-label">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="name"
                                    name="name"
                                    placeholder="Enter name"
                                    value={inputs.name}
                                    onChange={handleInput}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    className="form-control"
                                    id="email"
                                    name="email"
                                    placeholder="Enter email"
                                    value={inputs.email}
                                    onChange={handleInput}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="phone" className="form-label">
                                    Phone
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="phone"
                                    name="phone"
                                    placeholder="Enter phone"
                                    value={inputs.phone}
                                    onChange={handleInput}
                                    required
                                />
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
                                    placeholder="Enter address"
                                    value={inputs.address}
                                    onChange={handleInput}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="id_country" className="form-label">
                                    Country
                                </label>
                                <select
                                    className="form-select"
                                    id="id_country"
                                    name="id_country"
                                    value={inputs.id_country}
                                    onChange={handleInput}
                                >
                                    <option value="">-- Chọn quốc gia --</option>
                                    {countries.map((country) => {
                                        return(
                                            <option key={country.id_country} value={country.id_country}>
                                                {country.id_country}
                                            </option>
                                        )
                                    })}
                                </select>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">
                                    Password (Bỏ trống nếu không đổi)
                                </label>
                                <input
                                    type="password"
                                    className="form-control"
                                    id="password"
                                    name="password"
                                    placeholder="Enter new password"
                                    value={inputs.password}
                                    onChange={handleInput}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="role" className="form-label">
                                    Role
                                </label>
                                <select
                                    className="form-select"
                                    id="role"
                                    name="role"
                                    value={inputs.role}
                                    onChange={handleInput}
                                >
                                    <option value="admin">Admin</option>
                                    <option value="member">User</option>
                                </select>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Avatar</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    multiple
                                    onChange={handleFile}
                                />
                                {errors.avatar && (
                                    <small className="text-danger">{errors.avatar}</small>
                                )}
                            </div>

                            {/* Ảnh hiện có từ database */}
                            {oldImages.length > 0 && (
                                <div className="mb-3">

                                    <ul
                                        style={{
                                            display: "flex",
                                            gap: "15px",
                                            marginTop: "10px",
                                            listStyle: "none",
                                            padding: 0,
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        {oldImages.map((item) => (
                                            <li
                                                key={item.name}
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <img
                                                    src={'http://localhost:5000/' + String(item.name).replace(/^\/+/, "")}
                                                    width="80"
                                                    height="100"
                                                />
                                                <input
                                                    type="checkbox"
                                                    value={item.name}
                                                    checked={item.checked}
                                                    onChange={handleOldImage}
                                                    style={{ marginTop: "8px" }}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Ảnh mới chọn xem trước */}
                            {files.length > 0 && (
                                <div
                                    style={{
                                        display: "flex",
                                        gap: "15px",
                                        marginTop: "15px",
                                        marginBottom: "15px",
                                        flexWrap: "wrap",
                                    }}
                                >
                                    {files.map((item, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                            }}
                                        >
                                            <img
                                                src={URL.createObjectURL(item)}
                                                alt="preview"
                                                width="80"
                                                height="80"
                                                style={{ objectFit: "cover" }}
                                            />
                                            <input
                                                type="checkbox" style={{marginTop: "8px" }}
                                            />                                            
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn btn-success me-2"
                                disabled={submitting}
                            >
                                Submit
                            </button>
                            <button type="reset" className="btn btn-secondary" disabled={submitting}>
                                Reset
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Update;