import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

function EditProduct() {
    const { id } = useParams();

    const [errors, setErrors] = useState({});
    const [brands, setBrands] = useState([]);
    const [category, setCategory] = useState([]);

    const [file, setFile] = useState([]);
    const [oldImages, setOldImages] = useState([]);
    const [avatarCheckBox,setAvatarCheckBox] = useState([]);
    
    const [inputs, setInputs] = useState({
        id_category: "",
        id_brand: "",
        name: "",
        price:"",
        web_id:"",
        status: "",
        sale: "",
        condition:"",
        detail:"",        
        company_profile:"",
        highlight:"",
        active:"",
    });

    // lấy data localStorage
    useEffect(() => {
        
        const token = localStorage.getItem("token");

        const config = {
            headers: {
                Authorization: 'Bearer '+ token,
                Accept : "application/json"
            },
        };
        axios.get(
            'http://localhost:5000/api/admin/product/edit/'+ id,config)

        .then((res) =>{
            console.log(res.data.data)
            const product = res.data.data;
                setInputs({
                    id_category: product.id_category,
                    id_brand: product.id_brand,
                    name: product.name,
                    price: product.price,
                    web_id: product.web_id,
                    status: product.status,
                    sale: product.sale,
                    condition: product.condition,
                    detail: product.detail,        
                    company_profile: product.company_profile,
                    highlight:"0",
                    active:"0",
            });
            let images = [];
            if (product.image) {
                if (Array.isArray(product.image)) {
                    images = product.image;
                } else if (typeof product.image === "string") {
                    try {
                        const parsed = JSON.parse(product.image);
                        images = Array.isArray(parsed) ? parsed : [product.image];
                    } catch {
                        // Trường hợp chuỗi phân tách dấu phẩy hoặc 1 tên file đơn
                        images = product.image.includes(",")
                            ? product.image.split(",").map((s) => s.trim())
                            : [product.image];
                    }
                }
            }

            setOldImages(
                images.map((img) => ({
                    name: img,
                    checked: false,
                }))
            );

        })
        .catch((err) => {
            console.log(err);
        });

        // Lấy danh sách category từ API
        axios.get("http://localhost:5000/api/admin/category/list")
        .then((res) => {           
            const list = res.data.data || res.data;
            setCategory(Array.isArray(list) ? list : []);
        })
        .catch((err) => { console.log(err); });



        axios.get("http://localhost:5000/api/admin/brand/list")
        .then((res) => {           
            const list = res.data.data || res.data;
            setBrands(Array.isArray(list) ? list : []);
        })
        .catch((err) => { console.log(err); });

    },[id]);

    // handle input
    const handleInput = (e) => {
        const {name , value} = e.target;

        setInputs((state)=>{
            const newState = { 
                ...state, 
                [name]: value 
            };
            
            // Nếu người dùng chuyển status về "0" (New), reset sale về "0"
            if (name === "status" && value === "0") {
                newState.sale = "0";
            }
            
            return newState;
        })
    }

    const handleOldImage = (e) => {
        const { value, checked } = e.target;

        setOldImages((prev) =>
            prev.map((item) =>
                item.name === value
                    ? { ...item, checked }
                    : item
            )
        );
    };

    const handleFile = (e) => {
        const selectedFiles = Array.from(e.target.files);

        const remainOldImages = oldImages.filter(
            (item) => !item.checked
        ).length;

        if (remainOldImages + selectedFiles.length > 3) {
            setErrors({
                image: "Tổng số ảnh sau khi cập nhật không được vượt quá 3",
            });
            e.target.value = "";
            return;
        }

        const validTypes = [
            "image/png",
            "image/jpeg",
        ];

        let error = {};

        selectedFiles.forEach((item) => {
            if (!validTypes.includes(item.type)) {
                error.image = "File phải là jpg, jpeg hoặc png";
            }

            if (item.size > 1024 * 1024) {
                error.image = "File không được lớn hơn 1MB";
            }
        });

        if (Object.keys(error).length > 0) {
            setErrors(error);
            e.target.value = "";
            return;
        }

        setErrors({});
        setFile(selectedFiles);
    };

    function handleSubmit(e) {
        e.preventDefault();

        let flag = true;
        let errorSubmit = {};

        // validate input
        if(inputs.name == "") {
            errorSubmit.name = "Vui lòng nhập tên";
            flag = false;
        }

        if(inputs.price == ""){
            errorSubmit.price = "Vui lòng nhập price";
            flag = false;
        }

        if (inputs.id_category == "") {
            errorSubmit.category = "Vui lòng nhập category";
            flag = false;
        }

        if (inputs.id_brand == "") {
            errorSubmit.brand = "Vui lòng nhập brand";
            flag = false;
        }
        if (inputs.status == "1" && (inputs.sale == "" || Number(inputs.sale) <= 0)) {
            errorSubmit.sale = "Vui lòng nhập % Sale";
            flag = false;
        }
        
        if (!flag) {
            setErrors(errorSubmit);
            return;
        }

            // clear error trước khi call API
        setErrors({});

        const token = localStorage.getItem("token");
        const config ={
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "multipart/form-data",
                }
        }
           
        const formData = new FormData();
        
        // Các trường thông tin sản phẩm
        formData.append("name", inputs.name);
        formData.append("price", inputs.price);
        formData.append("id_category", inputs.id_category);
        formData.append("id_brand", inputs.id_brand);
        formData.append("status", inputs.status);
        formData.append("sale", inputs.sale);
        formData.append("company_profile", inputs.company_profile);
        formData.append("detail", inputs.detail);
        formData.append("web_id", inputs.web_id);
        formData.append("condition", inputs.condition);
        formData.append("highlight", inputs.highlight);
        formData.append("active", inputs.active);

        // 1. Danh sách ảnh mới upload
        file.forEach((item) => {
            formData.append("image", item);
        });

        // 2. Danh sách ảnh cũ muốn xóa
        const imageDelete = oldImages
            .filter((item) => item.checked)
            .map((item) => item.name);

        imageDelete.forEach((item) => {
            formData.append("imageDelete", item);
        });

        avatarCheckBox.forEach((item) => {
            formData.append("avatarCheckBox[]", item);
        });

        axios.post('http://localhost:5000/api/admin/product/edit/'+ id, 
            formData,config)        
        .then((response) => {
            console.log(response.data);
                       
            if(response.data.errors){
                setErrors(response.data.errors);
            } else {
                alert("Cập nhật thành công");
                setFile([]); // Xóa danh sách ảnh xem trước
                setOldImages((state) =>state.filter((item) => !item.checked));// Xóa danh sách ảnh cũ đã được chọn xóa
                setAvatarCheckBox([]);// Xóa danh sách checkbox
                // Tải lại thông tin user từ Backend
                axios.get('http://localhost:5000/api/admin/product/edit/' + id,config)
                .then((response) => {
                    const user = response.data.data;

                    let images = [];

                    if (user.image) {
                        if (Array.isArray(user.image)) {
                            images = user.image;
                        } else {
                            try {
                                const parsed = JSON.parse(user.image);
                                images = Array.isArray(parsed)
                                    ? parsed
                                    : [user.image];
                            } catch {
                                images = user.image.includes(",")
                                    ? user.image.split(",").map((s) => s.trim())
                                    : [user.image];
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
            }
        });
    }

    return (
        <div className="col-sm-9">
            <div className="signup-form">
                <h2>Edit Product !</h2>

                    <form onSubmit={handleSubmit}>
                        <input type="text"name="name"placeholder="Name"value={inputs.name}onChange={handleInput}/>
                        <p style={{ color: "red" }}>{errors.name}</p>

                        <input type="price"name="price"placeholder="Price"value={inputs.price}onChange={handleInput}/>
                        <p style={{ color: "red" }}>{errors.price}</p>

                        <select name="id_category" value={inputs.id_category} onChange={handleInput}>
                            <option value="">Please choose Category</option>
                            {category?.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.id} 
                                </option>
                                ))}
                        </select>
                        <p style={{ color: "red"}}> {errors.category}</p>
                        
                        {/* Select Brand */}
                        <select name="id_brand" value={inputs.id_brand} onChange={handleInput}>
                            <option value="">Please choose Brand</option>
                            {brands?.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.id}
                                </option>
                            ))}
                        </select>
                        <p style={{ color: "red" }}>{errors.brand}</p>

                        <select name="status" value={inputs.status} onChange={handleInput}>
                            <option value="0">New</option>
                            <option value="1">Sale</option>
                        </select>
                        {inputs.status == "1" && (
                            <>
                                <input type="number" name="sale"placeholder="Sale %" value={inputs.sale}onChange={handleInput}/>
                                <p style={{ color: "red" }}> {errors.sale}</p>
                            </>
                        )}

                        <input type="text"name="company_profile"placeholder="Company"value={inputs.company_profile}onChange={handleInput}/>
                        <p style={{ color: "red" }}>{errors.company}</p>

                        <input name="detail"placeholder="Detail"value={inputs.detail}onChange={handleInput}/>

                        <input type="file" name="file" multiple accept="image/*" onChange={handleFile}/>
                        <p style={{ color: "red" }}>{errors.image}</p>

                        {/* Ảnh cũ */}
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
                                        src={'http://localhost:5000/uploads/' + String(item.name).replace(/^\/+/, "")}
                                        alt={item.name}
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

                        {/* Ảnh mới */}
                        <div
                            style={{
                                display: "flex",
                                gap: "15px",
                                marginTop: "15px",
                                flexWrap: "wrap",
                            }}
                        >
                            {file.map((item, index) => (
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
                                    />

                                    <input
                                        type="checkbox" style={{marginTop: "8px" }}
                                    />
                                </div>
                            ))}
                        </div>

                        <button type="submit"className="btn btn-default">Signup</button>

                    </form>

            </div>
        </div>
    );
}

export default EditProduct;