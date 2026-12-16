import { Link } from "react-router-dom";

function Dashboard (){
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    
    return (

      <div className="d-flex">
        {/* Sidebar */}
        <div className="bg-dark text-white p-3 vh-100 sidebar">
          <h2 className="text-center">Admin</h2>
          <ul className="nav flex-column mt-4">
            <li className="nav-item"><Link to="/member/dashboard" className="nav-link text-white active">Dashboard</Link></li>
            <li className="nav-item"><Link to="/member/formsBlog/list" className="nav-link text-white active">Blog</Link></li>
            <li className="nav-item"><Link to={"/member/update/"+ auth.id} className="nav-link text-white">Forms</Link ></li>
          </ul>
        </div>
        {/* Main Content */}
        <div className="flex-grow-1 p-4">
          <h1 className="text-success">Dashboard</h1>
          <div className="row mt-4">
            <div className="col-md-4">
              <div className="card shadow-sm p-3 border-success">
                <h5>Total Users</h5>
                <p className="fs-3 text-success">120</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card shadow-sm p-3 border-success">
                <h5>Orders</h5>
                <p className="fs-3 text-success">56</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card shadow-sm p-3 border-success">
                <h5>Revenue</h5>
                <p className="fs-3 text-success">$12,300</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

export default Dashboard;