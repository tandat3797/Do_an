import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";


function Login (){
    
    const navigate = useNavigate();

    const [inputs, setInputs] = useState ({
      email: "",
      password: "",
      level: 0,
    })
    const [errors, setErrors] = useState({});

    function hanldeInput (e){
      const { name, value } = e.target;

      setInputs((state) => ({
        ...state,
        [name]: value,
      }))
    }

    function handleSubmit (e) {
      e.preventDefault();

      let flag = true;
      let errorSubmit = {};

      if(inputs.email === "") {
        errorSubmit.email = "Vui lòng nhập email";
        flag = false;
      }

      if(inputs.password === ""){
        errorSubmit.password="Vui lòng nhập password";
        flag = false;
      }

      setErrors(errorSubmit);
      
      if(flag) {

        const data = {
          email: inputs.email,
          password: inputs.password,
          level: 0
        }
        axios.post('http://localhost:5000/api/admin/user/login', data)      
        .then ((response) => {
                console.log(response.data)

                if(response.data.errors) {
                    setErrors(response.data.errors);

                } else {
                    let auth = response.data.Auth ?? response.data.auth ?? response.data.user;
                    let token = response.data.token;
                    
                    localStorage.setItem("token", token);
                    localStorage.setItem("auth", JSON.stringify(auth));
                        
                    alert("Đăng nhập thành công")
                    navigate('/member/dashboard');
                } 
            })
            .catch(function(error) {
                console.log(error)
                alert("Đăng nhập thất bại, vui lòng kiểm tra lại email hoặc mật khẩu!");
              }
      )}
    }

    return(
      <div className="login-box">
        <div className="logo">
          <img src="https://img.icons8.com/color/96/000000/admin-settings-male.png" alt="Logo" />
          <h3 className="text-success">Admin Panel</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email address</label>
            <input type="email"  className="form-control" id="email" name="email" placeholder="Enter email"  value= {inputs.email}onChange={hanldeInput} />
            {errors.email && <small className="text-danger">{errors.email}</small>}
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input type="password" className="form-control" id="password"  name="password" placeholder="Password"value= {inputs.password}onChange={hanldeInput} />
            {errors.password && <small className="text-danger">{errors.password}</small>}
          </div>
          <button type="submit" className="btn btn-success w-100">Login</button>
          <p className="mt-3 text-center">Don't have an account? <a href="/member/register" className="text-success">Register</a></p>
        </form>
      </div>
    )
}
export default Login;
