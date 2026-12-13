# MultiU2be

Xem nhiều video YouTube cùng lúc trong dạng lưới, kèm kiểm tra link có hoạt động hay không.

## Chạy

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # bản build ở thư mục dist/
```

## Cấu trúc

```
src/
├── App.jsx                  # state chính: cài đặt, danh sách player
├── main.jsx
├── index.scss               # style chung, nút bấm
├── styles/_variables.scss   # màu sắc
├── lib/youtube.js           # phân tích link, tạo link nhúng, gửi lệnh tới player
├── hooks/useLocalStorage.js # lưu cài đặt vào trình duyệt
└── components/
    ├── ControlPanel.jsx     # thanh nhập link + nút điều khiển
    ├── PlayerGrid.jsx       # lưới khung hình
    └── PlayerCell.jsx       # 1 khung YouTube
```

## Ghi chú

- Điều khiển tất cả player qua `postMessage` (cần `enablejsapi=1`), xem `sendCommand` trong `lib/youtube.js`.
- Trình duyệt chỉ cho tự phát khi video đang tắt tiếng.
- Video bị chủ kênh tắt nhúng sẽ báo lỗi trong khung, khi đó dùng nút ↗ để mở trên YouTube.
