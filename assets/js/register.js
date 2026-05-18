// ==========================================
    // PHẦN 1: LOGIC ẨN/HIỆN GIAO DIỆN (UI)
    // ==========================================
    function showForm(role) {
        document.getElementById('roleSelection').classList.add('hidden');
        if (role === 'candidate') {
            document.getElementById('candidateFormSection').classList.remove('hidden');
        } else {
            document.getElementById('employerFormSection').classList.remove('hidden');
        }
    }

    function goBack() {
        document.getElementById('candidateFormSection').classList.add('hidden');
        document.getElementById('employerFormSection').classList.add('hidden');
        document.getElementById('roleSelection').classList.remove('hidden');
    }

    // ==========================================
    // PHẦN 2: LOGIC CALL API & SUBMIT FORM
    // ==========================================
    document.addEventListener("DOMContentLoaded", function() {
        const API_BASE_URL = 'http://127.0.0.1:8000';

        // --- A. TẢI DANH SÁCH QUỐC GIA TỰ ĐỘNG ---
        function loadCountries() {
            const API_COUNTRY_URL = `${API_BASE_URL}/api/countries/`;
            fetch(API_COUNTRY_URL)
                .then(response => response.json())
                .then(data => {
                    console.log("Dữ liệu Quốc gia trả về:", data);
                    const countryList = Array.isArray(data) ? data : data.results;
                    if (!Array.isArray(countryList)) return;

                    const candCountrySelect = document.getElementById('cand_country');
                    const empCountrySelect = document.getElementById('emp_country');

                    if (candCountrySelect) candCountrySelect.innerHTML = '<option value="">-- Chọn Quốc gia --</option>';
                    if (empCountrySelect) empCountrySelect.innerHTML = '<option value="">-- Chọn Quốc gia --</option>';

                    countryList.forEach(country => {
                        if (candCountrySelect) {
                            const opt1 = document.createElement('option');
                            opt1.value = country.id; opt1.textContent = country.name;
                            candCountrySelect.appendChild(opt1);
                        }
                        if (empCountrySelect) {
                            const opt2 = document.createElement('option');
                            opt2.value = country.id; opt2.textContent = country.name;
                            empCountrySelect.appendChild(opt2);
                        }
                    });
                })
                .catch(error => console.error('Lỗi tải danh sách Quốc gia:', error));
        }

        // --- B. TẢI DANH SÁCH TỈNH THÀNH TỰ ĐỘNG (MỚI THÊM) ---
        function loadCities() {
            const API_CITY_URL = `${API_BASE_URL}/api/cities/`;
            fetch(API_CITY_URL)
                .then(response => response.json())
                .then(data => {
                    console.log("Dữ liệu Tỉnh thành trả về:", data);
                    // Tự động bóc mảng từ kết quả phân trang của Django (.results) nếu có
                    const cityList = Array.isArray(data) ? data : data.results;
                    if (!Array.isArray(cityList)) return;

                    const candCitySelect = document.getElementById('cand_city');
                    const empCitySelect = document.getElementById('emp_city');

                    if (candCitySelect) candCitySelect.innerHTML = '<option value="">-- Chọn Tỉnh/Thành phố --</option>';
                    if (empCitySelect) empCitySelect.innerHTML = '<option value="">-- Chọn Tỉnh/Thành phố --</option>';

                    cityList.forEach(city => {
                        if (candCitySelect) {
                            const opt1 = document.createElement('option');
                            opt1.value = city.id; opt1.textContent = city.name;
                            candCitySelect.appendChild(opt1);
                        }
                        if (empCitySelect) {
                            const opt2 = document.createElement('option');
                            opt2.value = city.id; opt2.textContent = city.name;
                            empCitySelect.appendChild(opt2);
                        }
                    });
                })
                .catch(error => console.error('Lỗi tải danh sách Tỉnh thành:', error));
        }

        // Kích hoạt nạp dữ liệu ban đầu
    loadCountries();
    loadCities();

    // ==============================================================
    // THÊM MỚI: LẮNG NGHE SỰ KIỆN CHỌN TỈNH/THÀNH ĐỂ TẢI QUẬN/HUYỆN
    // ==============================================================
    const empCitySelect = document.getElementById('emp_city');
    const locDistrictSelect = document.getElementById('loc_district');

    if (empCitySelect && locDistrictSelect) {
        empCitySelect.addEventListener('change', function() {
            const cityId = this.value; // Lấy ID của Tỉnh/Thành vừa được chọn

            // Nếu người dùng chọn lại dòng "-- Chọn Tỉnh/Thành phố --" thì xóa sạch quận huyện
            if (!cityId) {
                locDistrictSelect.innerHTML = '<option value="">-- Chọn Quận/Huyện --</option>';
                return;
            }

            // Hiện chữ đang tải cho chuyên nghiệp
            locDistrictSelect.innerHTML = '<option value="">-- Đang tải dữ liệu... --</option>';

            // Gọi API truyền cityId vào đường link
            fetch(`${API_BASE_URL}/api/cities/${cityId}/districts/`)
                .then(response => response.json())
                .then(data => {
                    const districtList = Array.isArray(data) ? data : data.results;

                    // Reset lại ô chọn
                    locDistrictSelect.innerHTML = '<option value="">-- Chọn Quận/Huyện --</option>';

                    if (!Array.isArray(districtList)) return;

                    // Đổ dữ liệu Quận/Huyện mới vào
                    districtList.forEach(district => {
                        const opt = document.createElement('option');
                        opt.value = district.id;
                        opt.textContent = district.name;
                        locDistrictSelect.appendChild(opt);
                    });
                })
                .catch(error => {
                    console.error('Lỗi tải danh sách Quận/Huyện:', error);
                    locDistrictSelect.innerHTML = '<option value="">-- Lỗi tải dữ liệu --</option>';
                });
        });
    }

        // Kích hoạt nạp dữ liệu từ database khi mở trang web
        loadCountries();
        loadCities();

        // --- C. XỬ LÝ GỬI FORM ỨNG VIÊN ---
        const candidateForm = document.getElementById('candidateForm');
        if (candidateForm) {
            candidateForm.addEventListener('submit', function(e) {
                e.preventDefault();
                // Lưu ý: Request body gửi lên tuân theo đúng khuôn mẫu dữ liệu của Swagger
                const payload = {
                    username: document.getElementById('cand_username').value,
                    email: document.getElementById('cand_email').value,
                    password: document.getElementById('cand_password').value,
                    gender: document.getElementById('cand_gender').value,
                    country: parseInt(document.getElementById('cand_country').value)
                };
                fetch(`${API_BASE_URL}/api/auth/register/candidate/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                })
                .then(response => {
                    if(response.status === 201) {
                        alert('Đăng ký Ứng viên thành công!');
                        window.location.href = 'login.html';
                    } else {
                        alert('Lỗi dữ liệu, kiểm tra F12 > Network!');
                    }
                });
            });
        }

        // --- D. XỬ LÝ GỬI FORM NHÀ TUYỂN DỤNG ---
        const employerForm = document.getElementById('employerForm');
        if (employerForm) {
            employerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const payload = {
                    username: document.getElementById('emp_username').value,
                    email: document.getElementById('emp_email').value,
                    password: document.getElementById('emp_password').value,
                    gender: document.getElementById('emp_gender').value,
                    country: parseInt(document.getElementById('emp_country').value),
                    company: {
                        name: document.getElementById('comp_name').value,
                        tax_code: document.getElementById('comp_tax').value,
                        type: document.getElementById('comp_type').value,
                        employee_size: document.getElementById('comp_size').value,
                        description: document.getElementById('comp_desc').value,
                        country: parseInt(document.getElementById('emp_country').value),
                        new_locations: [{
                            label: "HEADQUARTERS",
                            is_primary: true,
                            address_street: document.getElementById('loc_street').value,
                            district: parseInt(document.getElementById('loc_district').value)
                        }]
                    }
                };
                fetch(`${API_BASE_URL}/api/auth/register/employer/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                })
                .then(response => {
                    if(response.status === 201) {
                        alert('Đăng ký Nhà tuyển dụng thành công!');
                        window.location.href = 'login.html';
                    } else {
                        alert('Lỗi dữ liệu, kiểm tra F12 > Network!');
                    }
                });
            });
        }
    });