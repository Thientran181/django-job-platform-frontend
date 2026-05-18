document.addEventListener("DOMContentLoaded", function() {
            // LƯU Ý: Phần API Đăng nhập này sẽ cần cập nhật lại Body (Payload)
            // và chuẩn Headers sau khi ông Viễn gửi cho bạn cái 'client_id' nhé!

            const API_LOGIN_URL = 'http://127.0.0.1:8000/o/token/'; // Cổng lấy Token OAuth2

            document.getElementById('loginForm').addEventListener('submit', function(e) {
                e.preventDefault();

                // Tạm thời mình chỉ gom data, đợi Viễn chốt chuẩn OAuth2 rồi mình sẽ sửa lại phần fetch() này
                const username = document.getElementById('login_username').value;
                const password = document.getElementById('login_password').value;

                console.log("Đang đợi Viễn chốt chuẩn API để ghép lệnh Fetch gửi đi...");
                alert("Giao diện đã chuẩn! Chờ ghép API từ Viễn là chạy thôi.");
            });
        });