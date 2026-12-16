import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

function BlogDetail(props) { 
    let params = useParams();

    const [comments, setComments] = useState([]);
    const [getData, setData] = useState("");
    const [message, setMessage] = useState("");

    // Lấy thông tin user hiện tại (giả sử lưu object user hoặc userId khi đăng nhập)
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    const currentUserId = currentUser?._id || currentUser?.id;

    // Kiểm tra xem user hiện tại đã bình luận bài viết này chưa
    const hasCommented = 
    
    Boolean(currentUserId &&comments.some((item) => {
            const commentUserId = item.user_id?._id || item.user_id || item.userId;
            return String(commentUserId) === String(currentUserId);
        })
    );

    useEffect(() => {
        axios.get('http://localhost:5000/api/admin/blog/detail/' + params.id)
        .then(response => {
            const blogData = response.data?.data;
            setData(blogData);

            const listComments = Array.isArray(blogData?.comments)
                ? blogData.comments
                : []
                setComments(listComments)
        })
        .catch(function(error){
            console.log(error);
        });
    }, [params.id]);

    function renderDetail() {     
        if(getData){
            return(
              <div className="single-blog-post">
                  <h3>{getData.title}</h3>
                  <div className="post-meta">
                    <ul>
                      <li><i className="fa fa-user" /> Admin</li>
                      <li><i className="fa fa-calendar" /> {getData.created_at}</li>
                    </ul>
                  </div>
                  <a href="#">
                      <img
                        src={'http://localhost:5000/' + (getData.image ? getData.image.replace(/\\/g, "/") : '')} // 2. Đổi value.image thành getData.image
                        alt="khong co anh"  
                        width="30"
                      />                  
                  </a>
                  <p>{getData.description}</p>
                <div className="pager-area">
                    <ul className="pager pull-right">
                        <li><a href="#">Pre</a></li>
                        <li><a href="#">Next</a></li>
                    </ul>
                </div>                  
              </div>
            );
        }       
    }
    const handleComment = async (e) => {
        e.preventDefault();

        const isLoggined = localStorage.getItem('token');

        if(!isLoggined){
            alert("Vui lòng đăng nhập trước khi bình luận")
            return;
        }
        if(!message){
            alert("Vui lòng nhập comment");
            return;
        }
        
        if (hasCommented) {
            alert("Bạn đã bình luận cho bài viết này rồi!");
            return;
        }
        const token = localStorage.getItem('token');
        try { 
            const response =  await axios.post('http://localhost:5000/api/admin/blog/comment/' 
                + params.id, {comment: message},
                {
                    headers: {
                        'Authorization': 'Bearer ' + token,
                    }
                }
            );
            if (response.data.status) {
                    // Đảm bảo item comment có user_id để hasCommented nhận diện ngay lập tức
                    const newComment = {
                        ...response.data.data,
                        user_id: response.data.data?.user_id || currentUserId,
                    };
                    // Thêm comment mới vào danh sách hiện tại để cập nhật giao diện ngay lập tức
                    setComments((state) => [...state, newComment]);
                    setMessage(""); // Reset ô nhập
                    alert("Bình luận thành công!");
                }
        } catch (error) {
                console.error("Lỗi khi gửi comment:", error);
                // Hiển thị thông báo lỗi từ backend nếu có (ví dụ: đã bình luận rồi)
                const errorMsg = error.response?.data?.message || "Lỗi server khi bình luận";
                alert(errorMsg);
        }
    }
    
    return (
        <div className="col-sm-9">
            <div className="blog-post-area">
                <h2 className="title text-center">Latest From our Blog</h2>
                {renderDetail()}
                <div className="pagination-area">    
                    <ul className="pagination">
                    <li><a href="#" className="active">1</a></li>
                    <li><a href="#">2</a></li>
                    <li><a href="#">3</a></li>
                    <li><a href="#"><i className="fa fa-angle-double-right" /></a></li>
                    </ul>
                </div>
            </div>
            <div className="rating-area">
                <ul className="ratings">
                <li className="rate-this">Rate this item:</li>
                <li>
                    <i className="fa fa-star color" />
                    <i className="fa fa-star color" />
                    <i className="fa fa-star color" />
                    <i className="fa fa-star" />
                    <i className="fa fa-star" />
                </li>
                <li className="color">(6 votes)</li>
                </ul>
                <ul className="tag">
                <li>TAG:</li>
                <li><a className="color" href="#">Pink <span>/</span></a></li>
                <li><a className="color" href="#">T-Shirt <span>/</span></a></li>
                <li><a className="color" href="#">Girls</a></li>
                </ul>
            </div>
            <div className="response-area">
                <h2>{comments.length} RESPONSES</h2>
                <ul className="media-list">
                    {comments.map((item, index) => {
                        return(
                            <div key={index}>
                                <li className="media">
                                    <a className="pull-left" href="#">
                                    <img src={'http://localhost:5000/' + (getData.image ? getData.image.replace(/\\/g, "/") : '')} alt="" width="50"/>
                                    </a>
                                    <div className="media-body">
                                        <ul className="sinlge-post-meta">
                                        <li><i className="fa fa-user" />Janis Gallagher</li>
                                        <li><i className="fa fa-clock-o" /> 1:33 pm</li>
                                        <li><i className="fa fa-calendar" /> DEC 5, 2013</li>
                                        </ul>
                                        <p>{item.comment}</p>
                                        <a className="btn btn-primary" href="#"><i className="fa fa-reply" />Replay</a>
                                    </div>
                                </li>
                            </div>
                        );
                    })}
                </ul>                    
            </div>
            <div className="replay-box">
                <div className="row">
                <div className="col-sm-12">
                    <h2>Leave a replay</h2>
                    <div className="text-area">
                    <div className="blank-arrow">
                        <label>Your Name</label>
                    </div>
                    <span>*</span>
                    <textarea name="message" rows={11} value={message} onChange={(e) => setMessage(e.target.value)} />
                    <button type="button" onClick={handleComment}className="btn btn-primary" href="#">Post comment</button>
                    </div>
                </div>
                </div>
            </div>
        </div> 
    );
}

export default BlogDetail;