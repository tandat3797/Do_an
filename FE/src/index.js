import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  BrowserRouter as Router,
  Routes,
  Route
} from 'react-router-dom';

import './index.css';

import Dashboard from './components/Layout/Dashboard';
import Login from './components/Member/Login';
import Register from './components/Member/Register';
import Update from './components/Member/Update';
import FormsBlog from './components/Blog/FormsBlog';
import BlogDetail from './components/Blog/BlogDetail';
import AddProduct from './components/Product/AddProduct';
import EditProduct from './components/Product/EditProduct';
import CartProduct from './components/Product/CartProduct';
import ForgetPassword from './components/Member/ForgetPassword';
import ResetPassword from './components/Member/ResetPassword';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <Router>
      <Routes>

        <Route path="/member/dashboard" element={<Dashboard />} />

        <Route path="/member/user/register" element={<Register />}/>

        <Route path="/member/user/login" element={<Login />} />

        <Route path="/member/update/:id" element={<Update />}/>

        <Route path="/member/formsBlog/list" element={<FormsBlog />}/>

        <Route path="/member/formsBlog/detail/:id" element={<BlogDetail />} />

        <Route path="/member/product/add" element={<AddProduct />}/>

        <Route path="/member/product/list" element={<CartProduct />}/>

        <Route path="/member/product/edit/:id" element={<EditProduct />}/>

        <Route path="/member/forget-password" element={<ForgetPassword />} />

        <Route path="/member/reset-password/:token" element={<ResetPassword />} />

      </Routes>
    </Router>
  </React.StrictMode>
);