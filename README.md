# Kẹp Sách Tab

Extension cho **Microsoft Edge** và **Google Chrome**: mỗi nhóm tab trở thành một mẩu giấy đánh dấu dính ở mép phải màn hình, giống dấu trang thò ra khỏi cuốn sách. Rê chuột vào để xem tab, cất cả nhóm lại khi chưa cần, và mở lại đúng chỗ đang đọc.

![Kẹp Sách Tab ở chế độ sáng và tối](docs/screenshot.png)

## Tính năng
- **Dải dấu trang** ở mép phải: bình thường chỉ hiện chữ cái đầu, rê chuột vào thì hiện tên nhóm.
- **Xem tab trong nhóm** bằng cách rê chuột, bấm để ghim thẻ lại.
- **Đọc**: mở một nhóm, gấp gọn các nhóm khác, nhảy tới tab đang đọc dở.
- **Kẹp lại**: cất cả nhóm, đóng tab cho gọn, nhớ vị trí đang đọc của từng tab.
- **Đọc tiếp**: mở lại cả nhóm đúng tên, đúng màu, cuộn về chỗ cũ.
- **Gom trang rời** thành nhóm, **đổi tên**, **đổi màu** ngay trên dải.
- Đồng bộ hai chiều với nhóm tab có sẵn của trình duyệt.
- Tự đổi sáng/tối theo máy, tự ẩn khi xem video toàn màn hình.

## Cài đặt (khoảng 1 phút)
1. Vào mục **Releases** ở cột bên phải trang này, chọn bản mới nhất, tải file **Kep-Sach-Tab-vX.X.zip** trong phần **Assets**.
2. Giải nén vào một thư mục **cố định**, ví dụ `Documents/Extensions/kep-sach-tab`. Đừng xóa hay di chuyển thư mục này sau khi cài.
3. Mở `edge://extensions` (Edge) hoặc `chrome://extensions` (Chrome).
4. Bật **Developer mode**.
5. Bấm **Load unpacked** và chọn thư mục vừa giải nén (thư mục có file `manifest.json`).
6. Nhấn **F5** ở các tab đang mở để dải dấu trang hiện ra.

Trình duyệt có thể nhắc bạn đang dùng extension ở chế độ nhà phát triển. Đó là bình thường với extension cài ngoài cửa hàng.

**Lưu ý hay gặp**
- Không bấm đúp file zip để "cài" như cài app: trình duyệt chỉ nhận **thư mục đã giải nén**.
- Trong mục Releases, tải file **Kep-Sach-Tab-vX.X.zip** ở phần Assets, không phải "Source code (zip)".
- Báo lỗi *"Manifest file is missing"*: bạn đang chọn thư mục ngoài. Hãy chọn đúng thư mục mà mở ra thấy ngay `manifest.json` (giải nén đôi khi tạo thư mục lồng nhau).

## Cập nhật lên bản mới
1. Tải bản mới, giải nén **đè lên** thư mục cũ.
2. Vào `edge://extensions`, bấm nút **Reload (↻)** của Kẹp Sách Tab.
3. Nhấn **F5** ở các tab đang mở.

Các nhóm đã kẹp vẫn được giữ nguyên.

## Cách dùng
| Thao tác | Kết quả |
|---|---|
| Rê chuột vào dải | Dấu trang trượt ra, hiện tên nhóm |
| Rê vào một dấu trang | Thẻ danh sách tab hiện ra |
| Bấm vào dấu trang | Ghim thẻ. Bấm × hoặc bấm ra ngoài để đóng |
| Nhấp đúp tên nhóm | Đổi tên |
| Bấm biểu tượng bookmark trên thẻ | Đổi màu |
| **Alt+B** hoặc bấm icon extension | Ẩn/hiện dải dấu trang |

## Quyền riêng tư
- Mọi dữ liệu (danh sách nhóm đã kẹp, lịch sử trang đã xem để nhớ chỗ đọc) **chỉ lưu trên máy bạn**, không gửi đi đâu, không đồng bộ sang máy khác.
- Extension xin quyền đọc mọi trang web chỉ để hiện dải dấu trang và ghi nhớ vị trí cuộn.

## Lỗi đã biết
| Mã | Mô tả | Cách tránh |
|---|---|---|
| BUG-07 | Bấm **Kẹp lại** 2 lần thật nhanh thì nhóm bị lưu 2 lần | Bấm **Bỏ** ở bản thừa |
| BUG-06 | Tab đang "ngủ" (Sleeping tabs của Edge) có thể không nhớ được vị trí đọc khi Kẹp lại. Đang chờ kiểm chứng | Mở tab đó ra xem trước khi Kẹp lại |
| Giới hạn | Dải không hiện trên trang hệ thống (`edge://`, `chrome://`, trang tab mới, cửa hàng extension) | Trình duyệt chặn mọi extension ở các trang này |

Gặp lỗi khác? Tạo một **Issue** trên trang GitHub này, kèm ảnh chụp màn hình.

## Phiên bản
| Phiên bản | Thay đổi |
|---|---|
| 2.2.0 | Sửa lỗi mất nhóm khi thao tác chồng nhau, dải không chết sau khi cập nhật, Đọc tiếp không dừng giữa chừng |
| 2.1.0 | Nhớ tab đang đọc qua lần tắt mở trình duyệt, tự ẩn khi toàn màn hình |
| 2.0.0 | Dải dấu trang nổi ở mép phải |
