import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';

function AddProduct(){
    const navigate = useNavigate(); 
    const [errors, setErrors] = useState({});    
    const [category, setCategory] = useState([]);
    const [brands, setBrands] = useState([]);
    const [file, setFile] = useState([]);
    
    useEffect(() => {
        // Lấy danh sách category từ API
        axios.get("http://localhost:5000/api/admin/category/list")
        .then((res) => {           
            const list = res.data.data || res.data;
            setCategory(Array.isArray(list) ? list : []);
        })
        .catch((err) => { console.log(err); });
    }, []);

    useEffect(() => {
        axios.get("http://localhost:5000/api/admin/brand/list")
        .then((res) => {           
            const list = res.data.data || res.data;
            setBrands(Array.isArray(list) ? list : []);
        })
        .catch((err) => { console.log(err); });
    }, []);

    const [inputs, setInputs] = useState({
        name: "",
        price:"",
        web_id:"",
        status: "0",
        sale: "",
        condition:"",
        detail:"",        
        company_profile:"",
        highlight:"0",
        active:"0",
    });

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

    function handleFile(e){
        const selectedFiles = Array.from(e.target.files);
        const validTypes = ["image/png", "image/jpeg", "image/jpg"];

        let error = {};
        let flag = true;

        if(selectedFiles.length > 3){
            error.image = "Chỉ upload tối đa 3 hình ảnh";
            flag = false;
        }

        selectedFiles.forEach((file)=> {
            if(!validTypes.includes(file.type)){
                error.image = "File phải là JPG, JPEG hoặc PNG";
                flag = false;
            }

            if(file.size > 1024 * 1024){
                error.image = "File không được lớn hơn 1MB";
                flag = false;
            }
        });

        if(!flag) {
            setErrors(error);
            return;
        }

        setErrors({});
        setFile(selectedFiles);
    }

    function handleSubmit(e){
        e.preventDefault();

        let flag = true;
        let errorSubmit = {};

        if(!inputs.name){
            errorSubmit.name = "Vui lòng nhập tên";
            flag = false;
        }

        if(!inputs.web_id){
            errorSubmit.web_id = "Vui lòng nhập web_id";
            flag = false;
        }

        if(!inputs.price){
            errorSubmit.price = "Vui lòng nhập giá";
            flag = false;
        }
        
        if(!inputs.id_category){
            errorSubmit.category = "Vui lòng chọn category";
            flag = false;
        }

        if(!inputs.id_brand){
            errorSubmit.brand = "Vui lòng chọn brand";
            flag = false;
        }

        if(!inputs.company_profile){
            errorSubmit.company_profile = "Vui lòng nhập Company Profile";
            flag = false;
        }

        if(inputs.status == "1" && inputs.sale ==""){
            errorSubmit.sale = "Vui lòng nhập % Sale";
            flag = false;
        }

        if(!flag){
            setErrors(errorSubmit);
            return;
        }

        setErrors({});

        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("user")) || {};
        const id_user = userData.id || "1"; 

        const config = {
            headers: {
                'Authorization': 'Bearer ' + token,
                'Accept': "application/json",
            }
        }

        const formData = new FormData();

        formData.append('id_user', id_user);
        formData.append('name', inputs.name);
        formData.append('price', inputs.price);
        formData.append('id_category', inputs.id_category);
        formData.append('id_brand', inputs.id_brand);
        formData.append('web_id', inputs.web_id);
        formData.append('detail', inputs.detail);
        formData.append('status', inputs.status);
        formData.append('sale', inputs.sale);
        formData.append('company_profile', inputs.company_profile);
        formData.append('condition', inputs.condition);
        formData.append('highlight', inputs.highlight);
        formData.append('active', inputs.active);

        file.forEach((item) => {
            formData.append("image", item);
        });

        axios.post("http://localhost:5000/api/admin/product/add", formData, config)
        .then((response) => {
            console.log(response.data);
            if(response.data.errors){
                setErrors(response.data.errors);
            } else {
                alert("Create product thành công"); 
                navigate("/member/product/list")               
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
        <div className="blog-post-area">
          <div className="signup-form">
            <h2>Create Product</h2>

            <form onSubmit={handleSubmit} encType="multipart/form-data">
              
              {/* Select Category */}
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
                <p style={{ color: "red"}}> {errors.brand}</p>
                            
              <input type="text" placeholder="Name" name="name" value={inputs.name} onChange={handleInput}/>              
              {errors.name && (<p style={{color: "red"}}> {errors.name}</p>)}

              <input type="file" multiple onChange={handleFile}/>
              <p style={{ color: "red" }}> {errors.image}</p>

              <input type="text" placeholder="Web_id" name="web_id" value={inputs.web_id} onChange={handleInput}/>              
              <p style={{ color: "red"}}> {errors.web_id}</p> 

              <input type="number" placeholder="Price" name="price" value={inputs.price} onChange={handleInput}/>
                <p style={{ color: "red"}}> {errors.price}</p>   

              <select name="status" value={inputs.status} onChange={handleInput}>
                <option value="0">New</option>
                <option value="1">Sale</option>                
              </select>
              {inputs.status == "1" && (
                <>
                    <input type="number" name="sale" placeholder="Sale %" value={inputs.sale} onChange={handleInput}/>
                    <p style={{ color: "red" }}> {errors.sale} </p>
                </>
              )}
              
              <input type="text" placeholder="Condition" name="condition" value={inputs.condition} onChange={handleInput}/>              
              <input type="text" placeholder="Detail" name="detail" value={inputs.detail} onChange={handleInput}/>              
              <input type="text" placeholder="Company Profile" name="company_profile" value={inputs.company_profile} onChange={handleInput}/>              
              <input type="number" placeholder="Highlight" name="highlight" onChange={handleInput}/>              
              <input type="number" placeholder="Active" name="active" onChange={handleInput}/>              

              <button type="submit" className="btn btn-default">Create Product</button>
            </form>
          </div>
        </div>
      </div>
    );
}

export default AddProduct;