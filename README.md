# RoboLab Studio — mã nguồn MVP

## Chạy trên Windows
1. Giải nén tệp ZIP.
2. Mở PowerShell tại thư mục RoboLab-Studio.
3. Chạy:
   py -m http.server 8000 --directory dist
4. Mở http://localhost:8000 trên Chrome hoặc Edge.

Nếu máy tính không có Python, có thể dùng tiện ích Live Server trong VS Code để chạy dist/index.html.

## Linux/macOS
python3 -m http.server 8000 --directory dist

## Cấu trúc
- dist/index.html: giao diện và bố cục.
- dist/style.css: giao diện, responsive.
- dist/app.js: thư viện linh kiện 3D, lắp ráp, nối dây, kiểm tra mạch, mô phỏng logic và sân thử.
- dist/software.js: chế độ hiển thị tương thích khi WebGL không khả dụng.
- dist/vendor/: Three.js và OrbitControls (đã đi kèm, có giấy phép MIT).

## Giới hạn MVP
Không cần backend để chạy. OCCT cần được cài một lần trước khi nhập STEP. Dữ liệu dự án lưu bằng localStorage; thư viện STEP và file gốc lưu bằng IndexedDB.
Chương trình hỗ trợ tập lệnh Arduino cơ bản digitalWrite, analogWrite và delay;
chưa mô phỏng firmware Arduino/ESP32 đầy đủ, chưa có SPICE hay mô phỏng động lực học chính xác.
Sân thử là điều khiển minh họa.

## Cài đặt STEP Import (Windows)
Yêu cầu Node.js/npm và tar. Tại thư mục gốc repository:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-occt.ps1
npx http-server ./dist -p 8000 -c-1
```
Script tải occt-import-js 0.0.23 từ npm, xác minh SHA-1 của tarball đã kiểm thử, sao chép runtime WASM và giấy phép vào dist/vendor/occt, tạo fixtures cục bộ. Không cần commit runtime hoặc fixtures lên Git.
Mở http://localhost:8000. Chọn Nhập mô hình 3D, chọn tests/fixtures/cube-10mm.stp, kiểm tra kích thước 1 × 1 × 1 cm.
Dữ liệu IndexedDB phụ thuộc origin (host và port). Dùng Xuất/Mở để chuyển dự án cùng các STEP đang sử dụng.
Giới hạn: 20 MB mỗi STEP, 200.000 tam giác mỗi file, 60 giây xử lý; tổng STEP trong JSON 30 MB.
Trước khi phân phối sản phẩm kèm OCCT, cần rà soát nghĩa vụ giấy phép của OCCT và occt-import-js; script cài đặt không thay thế việc rà soát này. Kiểm tra quyền sử dụng các mô hình mẫu trước khi phân phối.
