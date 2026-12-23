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
Không cần npm hay backend để chạy phiên bản này. Dữ liệu dự án lưu cục bộ bằng localStorage.
Chương trình hỗ trợ tập lệnh Arduino cơ bản digitalWrite, analogWrite và delay;
chưa mô phỏng firmware Arduino/ESP32 đầy đủ, chưa có SPICE hay mô phỏng động lực học chính xác.
Sân thử là điều khiển minh họa.
