import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function FormsBlog(){
    const auth = JSON.parse(localStorage.getItem("auth")) || {};
    const userId = auth.id;

    const [getItem, setItem] = useState([]);
    useEffect(()=> {
        axios.get('http://localhost:5000/api/admin/blog/list')
        .then(response => {
            console.log(response.data.data);

            setItem(response.data.data || []);
        })
        .catch(function(error){
            console.log(error)
        })

    },[])


    return (

      <div className="d-flex">
        {/* Sidebar */}
        <div className="bg-dark text-white p-3 vh-100 sidebar">
          <h2 className="text-center">Admin</h2>
          <ul className="nav flex-column mt-4">
            <li className="nav-item"><Link to="/member/dashboard" className="nav-link text-white">Dashboard</Link></li>
            <li className="nav-item"><Link to="/member/formsBlog/list" className="nav-link text-white active">Blog</Link></li>
            <li className="nav-item"><Link to={"/member/update/"+ userId} className="nav-link text-white">Forms</Link></li>
          </ul>
        </div>
        {/* Main Content */}
        <div className="flex-grow-1 p-4">
          <h1 className="text-success">Blog</h1>
          <div className="card shadow-sm mt-4">
            <div className="card-header bg-success text-white">
              Blog List
            </div>
            <div className="card-body">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Image</th>
                    <th>Description</th>                  
                    <th>Content</th>
                    
                  </tr>
                </thead>
                <tbody>
                  {getItem && getItem.map((value, key) => (

                    <tr key={value.id || key}>

                      <td>{value.id}</td>
                      <td>{value.title}</td>
                      <td>
                        {value.image && (
                          <img
                            src={'http://localhost:5000/' + value.image.replace(/\\/g, "/")}
                            alt="khong co anh"  
                            width="50"
                          />
                      )}</td>
                      <td>{value.description}</td>                      
                      <td>{value.content}</td>                      
                    </tr>
                  ))}
                </tbody>

              </table>
              {/* Pagination */}
              <nav>
                <ul className="pagination justify-content-end">
                  <li className="page-item disabled"><button className="page-link" href="#">Previous</button></li>
                  <li className="page-item active"><button className="page-link" href="#">1</button></li>
                  <li className="page-item"><button className="page-link" href="#">2</button></li>
                  <li className="page-item"><button className="page-link" href="#">Next</button></li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    );
}
export default FormsBlog;