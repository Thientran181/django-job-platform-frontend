document.addEventListener("DOMContentLoaded", function() {
    const API_BASE_URL = 'http://127.0.0.1:8000';

    const locationTrigger = document.getElementById('locationTrigger');
    const locationPopover = document.getElementById('locationPopover');
    const cityListContainer = document.getElementById('cityList');
    const districtListContainer = document.getElementById('districtList');
    const districtPlaceholder = document.getElementById('districtPlaceholder');
    const selectedLocationText = document.getElementById('selectedLocationText');
    const btnClearLocation = document.getElementById('btnClearLocation');
    const btnApplyLocation = document.getElementById('btnApplyLocation');

    let selectedCityName = "Tất cả địa điểm";
    let selectedDistricts = [];

    // --- 1. ĐÓNG/MỞ POPOVER ĐỊA ĐIỂM ---
    if (locationTrigger && locationPopover) {
        locationTrigger.addEventListener('click', function(e) {
            e.stopPropagation();
            locationPopover.classList.toggle('hidden');
        });

        document.addEventListener('click', function(e) {
            if (!locationPopover.contains(e.target) && e.target !== locationTrigger) {
                locationPopover.classList.add('hidden');
            }
        });
    }

    // --- 2. GỌI API NẠP TỈNH/THÀNH PHỐ LÊN CỘT TRÁI ---
    function loadCitiesToHomepage() {
        if (!cityListContainer) return;

        fetch(`${API_BASE_URL}/api/cities/`)
            .then(response => {
                if (!response.ok) throw new Error("Không thể gọi API Cities");
                return response.json();
            })
            .then(data => {
                console.log("Dữ liệu Tỉnh thành trang chủ:", data);

                const cityList = Array.isArray(data) ? data : data.results;
                if (!Array.isArray(cityList)) return;

                // Xóa các dữ liệu cũ, reset về nút mặc định
                cityListContainer.innerHTML = '<div class="city-item active" data-id="">Tất cả địa điểm</div>';

                // Nạp động các Tỉnh/Thành từ DB vào
                cityList.forEach(city => {
                    const cityDiv = document.createElement('div');
                    cityDiv.className = 'city-item';
                    cityDiv.dataset.id = city.id;
                    cityDiv.textContent = city.name;
                    cityListContainer.appendChild(cityDiv);
                });
            })
            .catch(error => console.error('Lỗi khi tải danh sách Tỉnh/Thành:', error));
    }

    // --- 3. SỬA ĐỔI CHÍNH: ỦY QUYỀN SỰ KIỆN CLICK CHO CỘT TỈNH THÀNH ---
    if (cityListContainer) {
        cityListContainer.addEventListener('click', function(e) {
            // Tìm xem người dùng có click trúng thẻ có class 'city-item' hay không
            const targetItem = e.target.closest('.city-item');
            if (!targetItem) return; // Nếu bấm trượt ra ngoài thì không xử lý

            // Đổi màu xanh active cho item được chọn
            const cityItems = cityListContainer.querySelectorAll('.city-item');
            cityItems.forEach(i => i.classList.remove('active'));
            targetItem.classList.add('active');

            const cityId = targetItem.dataset.id;
            selectedCityName = targetItem.textContent;

            // Nếu chọn "Tất cả địa điểm" -> Quay về màn hình Robot trống
            if (!cityId) {
                if (districtPlaceholder) districtPlaceholder.classList.remove('hidden');
                if (districtListContainer) districtListContainer.classList.add('hidden');
                selectedCityName = "Tất cả địa điểm";
                selectedDistricts = [];
                return;
            }

            // Hiện trạng thái đang tải dữ liệu quận huyện
            if (districtPlaceholder) districtPlaceholder.classList.add('hidden');
            if (districtListContainer) {
                districtListContainer.classList.remove('hidden');
                districtListContainer.innerHTML = '<div style="font-size:13px; color:#6a737d; padding:10px;">Đang tải quận huyện...</div>';
            }

            // Fetch API lấy quận huyện dựa trên id tỉnh thành
            fetch(`${API_BASE_URL}/api/cities/${cityId}/districts/`)
                .then(response => response.json())
                .then(data => {
                    const districtList = Array.isArray(data) ? data : data.results;

                    if (districtListContainer) districtListContainer.innerHTML = '';

                    if (!Array.isArray(districtList) || districtList.length === 0) {
                        if (districtListContainer) districtListContainer.innerHTML = '<div style="font-size:13px; color:#6a737d; padding:10px;">Không có dữ liệu quận huyện</div>';
                        return;
                    }

                    // Đổ danh sách checkbox quận huyện vào cột phải
                    districtList.forEach(dist => {
                        const label = document.createElement('label');
                        label.className = 'district-item';
                        label.innerHTML = `
                            <input type="checkbox" class="district-checkbox" value="${dist.name}">
                            ${dist.name}
                        `;
                        districtListContainer.appendChild(label);
                    });
                })
                .catch(error => {
                    console.error('Lỗi khi tải danh sách Quận/Huyện:', error);
                    if (districtListContainer) districtListContainer.innerHTML = '<div style="font-size:13px; color:red; padding:10px;">Lỗi tải dữ liệu</div>';
                });
        });
    }

    // --- 4. XỬ LÝ SỰ KIỆN NÚT BẤM FOOTER ---
    if (btnClearLocation) {
        btnClearLocation.addEventListener('click', function() {
            const checkboxes = document.querySelectorAll('.district-checkbox');
            checkboxes.forEach(cb => cb.checked = false);
            selectedDistricts = [];

            // Tìm phần tử "Tất cả địa điểm" đầu tiên và kích hoạt lại lệnh click
            const firstCityItem = cityListContainer ? cityListContainer.querySelector('.city-item') : null;
            if (firstCityItem) firstCityItem.click();
        });
    }

    if (btnApplyLocation) {
        btnApplyLocation.addEventListener('click', function() {
            const checkboxes = document.querySelectorAll('.district-checkbox:checked');
            selectedDistricts = [];
            checkboxes.forEach(cb => selectedDistricts.push(cb.value));

            if (selectedDistricts.length > 0) {
                selectedLocationText.textContent = `${selectedCityName} (${selectedDistricts.join(', ')})`;
            } else {
                selectedLocationText.textContent = selectedCityName;
            }

            if (locationPopover) locationPopover.classList.add('hidden');
        });
    }

    // Khởi chạy hàm nạp tỉnh thành
    loadCountries = null; // Để tránh nhầm lẫn biến toàn cục nếu có
    loadCitiesToHomepage();
});