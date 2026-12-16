import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const filterStyle = {
    width: "220px",
    height: "40px",
    backgroundColor: "#F0F0E9",
    border: "none",
    outline: "none",
    padding: "6px 8px",
    fontSize: "14px",
    color: "#696763",
};
function CartProduct() {

    const [products, setProducts] = useState([]);

    // Giá trị tìm kiếm trên nút Search

    const [searchTerm, setSearchTerm] = useState("");
    const [nameFilter, setNameFilter] = useState("");
    const [priceFilter, setPriceFilter] = useState("");
    const [brandsFilter, setBrandsFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");


    // Điều kiện tìm kiếm sau khi nhấn Search
    const [appliedFilters, setAppliedFilters] = useState({
        name: "",
        price: "",
        brand: "",
        category: "",
        status: "",
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [loading, setLoading] = useState(true);

    // LẤY DANH SÁCH SẢN PHẨM
    useEffect(() => {

        axios
            .get("http://localhost:5000/api/admin/product/list")
            .then((res) => {
                const list = res.data?.data || [];
                // Chỉ lấy sản phẩm có trong giỏ hàng
                const mappedProducts = list.map((item) =>({
                        ...item,

                        // Lấy qty trực tiếp từ API
                        qty: Number(item.qty),
                    }));

                // Hiển thị lên form
                setProducts(mappedProducts);

                const newCart = {};
                mappedProducts.forEach((item) => {
                    newCart[item.id] = item.qty;
                });

                localStorage.setItem("cart", JSON.stringify(newCart));
            })
            .catch((err) => {
                console.error("Lỗi lấy danh sách sản phẩm:", err);
            })
            .finally(() => {
                setLoading(false);
            })
    }, []);

    // LẤY BRANDS TỪ API

    const brands = [
        ...new Map(
            products
                .filter((item) => item.id_brand != null)
                .map((item) => [
                    String(item.id_brand),
                    {
                        id: String(item.id_brand),
                        name:
                            item.brand_name ||
                            String(item.id_brand),
                    },
                ])
        ).values(),
    ];

    const categories = [
        ...new Map(
            products
                .filter((item) => item.id_category != null)
                .map((item) => [
                    String(item.id_category),
                    {
                        id: String(item.id_category),
                        name:
                            item.category_name ||
                            String(item.id_category),
                    },
                ])
        ).values(),
    ];

    const statuses = [
        ...new Set(
            products
                .map((item) => String(item.status))
                .filter((value) => value === "0" || value === "1")
        ),
    ];



    // Hàm hỗ trợ lấy ảnh đầu tiên (hỗ trợ cả chuỗi JSON mảng và chuỗi tên file thường)
    const getFirstImage = (imageField) => {
        if (!imageField) return "";
        try {
            const parsed = JSON.parse(imageField);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed[0];
            }
            return typeof parsed === "string" ? parsed : "";
        } catch {
            return imageField;
        }
    };

    const handleSearchSubmit = (e) => {

        e.preventDefault();

        // Lưu các điều kiện tìm kiếm
        setAppliedFilters({
            name: nameFilter.trim() || searchTerm.trim(),
            price: priceFilter,
            brand: brandsFilter,
            category: categoryFilter,
            status: statusFilter, 
        })

        setCurrentPage(1); // Reset về trang đầu tiên sau khi tìm kiếm
    }


    const filteredProducts = products.filter((item) => {

        // Lọc theo tên
        const keyword = appliedFilters.name.trim().toLowerCase();
        const nameMatch = String(item.name || "").toLowerCase().includes(keyword);


        // Lọc theo giá

        const price = Number(item.price);

        let priceMatch = true;
        if (appliedFilters.price == "0-500") {
            priceMatch = price >= 0 && price <= 500;
        } else if (appliedFilters.price == "500-1000") {
            priceMatch = price >= 500 && price <= 1000;
        } else if (appliedFilters.price == "above-1000") {
            priceMatch = price > 1000;
        }


        const brandMatch = appliedFilters.brand ? String(item.id_brand) === appliedFilters.brand : true;
        const categoryMatch = appliedFilters.category ? String(item.id_category) === appliedFilters.category : true;
        const statusMatch = appliedFilters.status ? String(item.status) === appliedFilters.status : true;
    
        return (nameMatch && priceMatch && brandMatch && categoryMatch && statusMatch);
    })

    /// PHÂN TRANG //
    const totalPages = Math.ceil(
        filteredProducts.length / itemsPerPage
    );

    const indexOfLastProduct = currentPage * itemsPerPage;

    const indexOfFirstProduct =
        indexOfLastProduct - itemsPerPage;

    const currentProducts = filteredProducts.slice(
        indexOfFirstProduct,
        indexOfLastProduct
    );

    // Đảm bảo trang hiện tại hợp lệ khi xóa sản phẩm
    useEffect(() => {

        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }

    }, [totalPages, currentPage]);



    // tăng số lượng
    const increaseQty = (id) => {
        const cart = JSON.parse(localStorage.getItem("cart")) || {};
        
        cart[id] = Number(cart[id]) + 1;
        localStorage.setItem("cart", JSON.stringify(cart));

        setProducts((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, qty: item.qty + 1 } : item
            )
        );
    };

    // giảm số lượng
    const decreaseQty = (id) => {
        const cart = JSON.parse(localStorage.getItem("cart")) || {};
        const currentQty = Number(cart[id]);

        if (currentQty > 0) {
            cart[id] = currentQty - 1;
            localStorage.setItem("cart", JSON.stringify(cart));

            setProducts((prev) =>
                prev.map((item) =>
                    item.id === id ? { ...item, qty: Math.max(item.qty - 1) } : item
                )
            );
        }
    };

    // xóa sản phẩm
    const handleDelete = async (id) => {

        if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi database?")) {
            return;
        }
        try {
            const res = await axios.delete(
                'http://localhost:5000/api/admin/product/delete/'+ id,
            );

            if (res.data.success) {
                const cart = JSON.parse(localStorage.getItem("cart")) || {};
                delete cart[id];
                localStorage.setItem("cart", JSON.stringify(cart));

                setProducts((prev) =>
                    prev.filter((item) => String(item.id) !== String(id))
                );

                alert("Xóa sản phẩm thành công!");
            }
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Xóa sản phẩm thất bại!");
        }
    };



    // tổng tiền
    const total = products.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.qty || 0),
        0
    );

    return (
        <div>
            <section id="cart_items">
                <div className="container">
                    <div className="breadcrumbs">
                        <ol className="breadcrumb">
                            <li><Link to="/">Home</Link></li>
                            <li className="active">Shopping Cart</li>
                        </ol>
                    </div>
                    
                    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: "15px",}}>
                    <form onSubmit={handleSearchSubmit} style={{ position: "relative", width: "220px",}}>
                        <input type="text" placeholder="Search" value={searchTerm} onChange={(e) =>setSearchTerm(e.target.value)}
                            style={filterStyle}
                        >
                        </input>
                        <button type="submit" aria-label="Search"
                            style={{
                                position: "absolute",
                                right: 0,
                                top: 0,
                                height: "36px",
                                width: "34px",
                                background: "transparent",
                                border: "none",
                                color: "#B2B2B2",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <i className="fa fa-search" />
                        </button>
                        {/* ---------------------  */}

                    </form>
                    </div>
                    {/* ------------------------ */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginBottom: "15px",
                        }}
                    >
                        <form 
                            onSubmit={handleSearchSubmit} 
                            style={{ 
                                display: "flex", 
                                alignItems:"center", 
                                flexWrap: "wrap", 
                                gap: "10px", 
                                marginBottom: "10px",
                                }}
                            >
                            <input type="text" placeholder="Name" value={nameFilter} onChange={(e) => setNameFilter(e.target.value)}
                                style={filterStyle}
                            />

                            <select value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}
                            aria-label="Choose-price"
                            style={filterStyle}
                            >
                                <option value="">Choose Price</option>
                                <option value="0-500">0-$500</option>
                                <option value="500-1000">$500 - $1000</option>
                                <option value="above-1000">Above $1000</option>
                            </select>

                            <select value={brandsFilter} onChange={(e) => setBrandsFilter(e.target.value)}
                            aria-label="Choose-brands"
                            style={filterStyle}
                            >
                                <option value="">Choose Brands</option>
                                {brands.map((brand)=> (
                                    <option key = {brand.id} value={brand.id}>
                                        {brand.name}
                                    </option>
                                ))}
                            </select>

                            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                            aria-label="Choose-category"
                            style={filterStyle}
                            >
                                <option value="">Choose Category</option>
                                {categories.map((item)=> (
                                    <option key = {item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                            
                            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Choose-status"
                            style={filterStyle}
                            >
                                <option value="">Choose Status</option>
                                {statuses.map((item)=> (
                                    <option key = {item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>


                            {/* Button Search */}
                            <button 
                                type = "submit" 
                                style = {{
                                    height: "36px",
                                    backgroundColor: "#FE980F",
                                    color: "#fff",
                                    padding: "6px 12px",
                                    fontSize: "14px",
                                    border: "none",
                                    cursor: "pointer",
                                    
                                }}
                            >
                                Search
                            </button>
                        </form>
                    </div>
                    <div className="table-responsive cart_info">
                        <table className="table table-condensed">
                            <thead>
                                <tr className="cart_menu">
                                    <td className="image">Item</td>
                                    <td className="description" />
                                    <td className="price">Price</td>
                                    <td className="quantity">Quantity</td>
                                    <td className="total">Total</td>
                                    <td />
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (

                                    <tr>
                                        <td colSpan="6" style={{
                                            textAlign: "center",
                                            padding: "30px",
                                        }}>
                                            Đang tải dữ liệu...
                                        </td>
                                    </tr>

                                ) : currentProducts.length > 0 ? (
                                currentProducts.map((item) => {
                                    const firstImage = getFirstImage(item.image);

                                    return (
                                        <tr key={item.id}>
                                            <td className="cart_product">
                                                <a href="#!">
                                                    <img src={"http://localhost:5000/uploads/" + firstImage} 
                                                    alt={item.name} 
                                                    width="60"
                                                    />
                                                </a>
                                            </td>
                                            <td className="cart_description">
                                                <h4><a href="#!">{item.name}</a></h4>
                                                <p>Web ID: {""}{item.web_id || item.id}</p>
                                            </td>
                                            <td className="cart_price">
                                                <p>${item.price}</p>
                                            </td>
                                            <td className="cart_quantity">
                                                <div className="cart_quantity_button">
                                                    <a
                                                        className="cart_quantity_up"
                                                        href="#!"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            increaseQty(item.id);
                                                        }}
                                                    >
                                                        {" "}
                                                        +{" "}
                                                    </a>
                                                    <input
                                                        className="cart_quantity_input"
                                                        type="text"
                                                        name="quantity"
                                                        value={item.qty}
                                                        readOnly
                                                        autoComplete="off"
                                                        size={2}
                                                    />
                                                    <a
                                                        className="cart_quantity_down"
                                                        href="#!"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            decreaseQty(item.id);
                                                        }}
                                                    >
                                                        {" "}
                                                        -{" "}
                                                    </a>
                                                </div>
                                            </td>
                                            <td className="cart_total">
                                                <p className="cart_total_price">
                                                    ${Number(item.price) * Number(item.qty)}
                                                </p>
                                            </td>
                                            <td className="cart_delete">
                                                <a
                                                    className="cart_quantity_delete"
                                                    href="#!"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleDelete(item.id);
                                                    }}
                                                >
                                                    <i className="fa fa-times"></i>
                                                </a>
                                            </td>
                                        </tr>
                                    );
                                })
                                ) : (
                                    <tr>
                                        <td colSpan="6" style={{
                                            textAlign: "center",
                                            padding: "30px",
                                        }}>
                                            Không có sản phẩm nào trong giỏ hàng.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                        
                        {/* ========================= */}
                        {/* PHÂN TRANG */}
                        {/* ========================= */}

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: "8px",
                                margin: "20px 0",
                            }}
                        >

                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() =>
                                    setCurrentPage((prev) => prev - 1)
                                }
                            >
                                Previous
                            </button>


                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((page) => (

                                <button
                                    type="button"
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    style={{
                                        padding: "8px 15px",
                                        border: "none",
                                        cursor: "pointer",
                                        backgroundColor:
                                            currentPage === page
                                                ? "#FE980F"
                                                : "#F0F0E9",
                                        color:
                                            currentPage === page
                                                ? "#fff"
                                                : "#696763",
                                    }}
                                >
                                    {page}
                                </button>

                            ))}


                            <button
                                type="button"
                                disabled={
                                    currentPage === totalPages ||
                                    totalPages === 0
                                }
                                onClick={() =>
                                    setCurrentPage((prev) => prev + 1)
                                }
                            >
                                Next
                            </button>

                        </div>

                        <p style={{ textAlign: "center" }}>
                            Hiển thị {filteredProducts.length > 0
                                ? indexOfFirstProduct + 1
                                : 0}
                            {" - "}
                            {Math.min(
                                indexOfLastProduct,
                                filteredProducts.length
                            )}
                            {" / "}
                            {filteredProducts.length} sản phẩm
                        </p>                        
                    </div>
                </div>
            </section>

            <section id="do_action">
                <div className="container">
                    <div className="heading">
                        <h3>What would you like to do next?</h3>
                        <p>Choose if you have a discount code or reward points you want to use or would like to estimate your delivery cost.</p>
                    </div>
                    <div className="row">
                        <div className="col-sm-6">
                            <div className="chose_area">
                                <ul className="user_option">
                                    <li>
                                        <input type="checkbox" />
                                        <label>Use Coupon Code</label>
                                    </li>
                                    <li>
                                        <input type="checkbox" />
                                        <label>Use Gift Voucher</label>
                                    </li>
                                    <li>
                                        <input type="checkbox" />
                                        <label>Estimate Shipping &amp; Taxes</label>
                                    </li>
                                </ul>
                                <ul className="user_info">
                                    <li className="single_field">
                                        <label>Country:</label>
                                        <select>
                                            <option>United States</option>
                                            <option>Bangladesh</option>
                                            <option>UK</option>
                                            <option>India</option>
                                            <option>Pakistan</option>
                                            <option>Ucrane</option>
                                            <option>Canada</option>
                                            <option>Dubai</option>
                                        </select>
                                    </li>
                                    <li className="single_field">
                                        <label>Region / State:</label>
                                        <select>
                                            <option>Select</option>
                                            <option>Dhaka</option>
                                            <option>London</option>
                                            <option>Dillih</option>
                                            <option>Lahore</option>
                                            <option>Alaska</option>
                                            <option>Canada</option>
                                            <option>Dubai</option>
                                        </select>
                                    </li>
                                    <li className="single_field zip-field">
                                        <label>Zip Code:</label>
                                        <input type="text" />
                                    </li>
                                </ul>
                                <a className="btn btn-default update" href="#!">Get Quotes</a>
                                <a className="btn btn-default check_out" href="#!">Continue</a>
                            </div>
                        </div>
                        <div className="col-sm-6">
                            <div className="total_area">
                                <ul>
                                    <li>Cart Sub Total <span>${total}</span></li>
                                    <li>Eco Tax <span>$2</span></li>
                                    <li>Shipping Cost <span>Free</span></li>
                                    <li>Total <span>${total + 2}</span></li>
                                </ul>
                                <a className="btn btn-default update" href="#!">Update</a>
                                <a className="btn btn-default check_out" href="#!">Check Out</a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default CartProduct;