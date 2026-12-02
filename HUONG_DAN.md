# HelloSchool — hướng dẫn

App luyện đọc tiếng Anh cho học sinh. Màn hình hiện chữ, em bấm 🎤 rồi đọc to. Điện thoại nhận diện giọng nói và so với chữ mẫu. Đọc đúng đủ số câu thì mở level tiếp theo.
Là trang web cài được lên điện thoại (PWA), **miễn phí hoàn toàn**: không cần máy chủ, không cần tài khoản.

## Các file

| File | Nội dung |
|---|---|
| `data.js` | **Bài học + cấu hình**: thầy cô sửa file này |
| `match.js` | So khớp câu máy nghe được với câu mẫu (đồng âm, số, viết tắt, từ ghép) |
| `app.js`, `index.html`, `style.css` | Giao diện |
| `sw.js`, `manifest.json`, `icon-*.png` | Cài lên màn hình điện thoại |
| `kiem_thu/test.html` | Trang kiểm thử phần so khớp + dữ liệu bài |

## Thử trên máy tính

```
python -m http.server 8000
```
- Mở http://localhost:8000 bằng Chrome và cho phép micro.
- Kiểm thử: http://localhost:8000/kiem_thu/test.html (tiêu đề trang phải là `PASS 49/49`).

Điện thoại **không** dùng được qua địa chỉ `http://192.168...` vì micro bắt buộc phải có https. Muốn thử trên điện thoại thì đưa lên GitHub Pages.

## Đưa lên mạng (GitHub Pages, miễn phí)

1. Repo hiện tại: https://github.com/ltthphuc/helloschool (trang: https://ltthphuc.github.io/helloschool/).
2. Tải lên toàn bộ file trong thư mục này (thư mục `kiem_thu` có thể bỏ).
3. Vào Settings → Pages → Branch `main` → Save.
4. Gửi link `https://<tài-khoản>.github.io/helloschool/` (hoặc mã QR) cho học sinh.
5. Học sinh mở bằng **Chrome** (Android) hoặc **Safari** (iPhone), rồi chọn "Thêm vào màn hình chính" để có biểu tượng như app.

## Soạn bài (`data.js`)

```js
{ title: 'Con vật', desc: 'Tên các con vật', icon: '🐶',
  items: [
    { en: 'dog', vi: 'con chó', pic: '🐶' },
    ...
  ] }
```
- Thêm level: chép một khối `{ ... }` rồi sửa nội dung. Level xếp theo thứ tự trong danh sách.
- `CONFIG.passRate = 0.8`: phải đúng 80% số câu mới qua level. `tries = 3`: mỗi câu được đọc 3 lần.
- `CONFIG.teacherCode`: mã để giáo viên mở mọi level (⚙️ → Mở khóa). **Hãy đổi mã mặc định `2468`.**
- Sửa bài xong, tăng `VERSION` trong `sw.js` (`'v1'` → `'v2'`) để máy học sinh lấy bản mới.

## Cách chấm

- Máy trả về tối đa 5 phương án nghe được, app lấy phương án khớp nhất với câu mẫu.
- Câu **≤ 3 từ phải đúng hết, không được thừa từ** (đề "Sorry" mà đọc "I am sorry" là sai). Câu dài hơn: từ thiếu, sai, thừa đều trừ điểm, phải khớp ≥ `CONFIG.sentenceRate` (85%: câu ≤ 6 từ phải đúng hết, câu ≥ 7 từ được lệch 1 từ). Từ đọc sai được tô đỏ, từ thừa được báo riêng.
- Coi là giống nhau:
  - từ đồng âm (two/to/too, red/read, colour/color…)
  - số viết bằng chữ số (3 = three, 21 = twenty-one)
  - viết tắt (I'm = I am, can't = cannot)
  - từ ghép viết liền hoặc rời (goodbye = good bye)
- Không tính "gần giống": teacher ≠ teachers. Tiếng ậm ừ (uh, um) và lặp lại liền nhau (nói vấp) không bị tính là thừa.
- Sao: đúng ngay lần đầu được 3 điểm, lần 2 được 2 điểm, lần 3 được 1 điểm. Tổng ≥ 90% điểm tối đa được ★★★, ≥ 70% được ★★, qua level được ★.
- Lần đọc không nghe thấy gì thì không bị trừ lượt.

## Giới hạn

- **Cần internet**: Chrome và Safari gửi giọng nói lên máy chủ của hãng để nhận diện.
- Đây là **"máy nghe ra chữ gì"**, không phải chấm phát âm từng âm. Từ đơn ngắn dễ nghe nhầm (ship/sheep). Level cao nên dùng câu.
- Không chạy trong trình duyệt của Zalo/Facebook: app tự nhắc mở bằng Chrome hoặc Safari. Firefox không hỗ trợ.
- Tiến độ lưu **trên từng máy** (localStorage). Đổi máy hoặc xóa dữ liệu trình duyệt thì mất tiến độ.

## Hướng phát triển

- Giáo viên xem tiến độ cả lớp (Firebase gói miễn phí, như Python Lab).
- Giáo viên soạn bài ngay trên web, không phải sửa file.
- Bài nghe-chọn, ghép hình với từ.
