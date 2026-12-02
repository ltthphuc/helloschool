# HelloSchool — hướng dẫn

App luyện đọc tiếng Anh cho học sinh. Màn hình hiện chữ, em bấm 🎤 rồi đọc to. Điện thoại nhận diện giọng nói và so với chữ mẫu. Đọc đúng đủ số câu thì mở level tiếp theo.
Là trang web cài được lên điện thoại (PWA), **miễn phí hoàn toàn**: GitHub Pages + Firebase gói miễn phí (dùng chung dự án `pythonlabltt` với Python Lab / C++ Lab).

- Trang thật: https://ltthphuc.github.io/helloschool/ — repo `ltthphuc/helloschool`
- 20 level, mỗi level 10 câu: **Cơ bản** (1–8), **Trung cấp** (9–14: giao tiếp hằng ngày ở trường), **Nâng cao** (15–20: câu dài, lịch sự, thuyết trình).

## Người dùng

Khi mở app chọn một trong ba:

| | Nhập | Bảng xếp hạng | Tiến độ |
|---|---|---|---|
| 🧑‍🎓 Học sinh | Họ tên + lớp | Có | Trên máy + máy chủ (đổi máy vẫn nhận lại level) |
| 👩‍🏫 Giáo viên | Họ tên | Có | Như học sinh |
| 🙈 Tự do (ẩn danh) | Không | Không | Chỉ trên máy này |

- Một điện thoại dùng được cho nhiều người: bấm **Đổi** ở màn hình chính. Mỗi người có tiến độ riêng.
- Cùng vai trò + họ tên + lớp được coi là **một người** (không phân biệt hoa thường, khoảng trắng). Học ở 2 máy thì kết quả được gộp lại.

## Luyện đọc

- Mỗi câu có **3 lượt đọc**. Sai lượt 1 hoặc 2 thì đọc lại, hoặc bấm "Bỏ qua câu này".
- Sai cả 3 lượt thì chọn **🔁 Đọc lại câu này** (thêm 3 lượt) hoặc **Qua câu khác ➜** (câu này tính sai).
- Đúng ≥ 80% số câu (8/10) thì qua level. Sao: đúng ngay lần đầu được 3 điểm, lần 2 được 2 điểm, lần 3 được 1 điểm, từ lần thứ 4 (sau khi Đọc lại) được 0 điểm. Tổng ≥ 90% điểm tối đa được ★★★, ≥ 70% được ★★, qua level được ★.

## Bảng xếp hạng (🏆)

- Hai tab **7 ngày qua** và **30 ngày qua**. Lọc được Tất cả / Học sinh / Giáo viên.
- Xếp theo **số level đã vượt qua** trong khoảng thời gian đó, bằng nhau thì xét **tổng sao**, rồi đến người xong sớm hơn.
- Hiện 10 người, bấm **Xem thêm** để hiện thêm 10 người nữa cho đến hết. Dòng của chính em được tô vàng.
- Chỉ người nhập tên mới được tính. Người ẩn danh không được gửi lên máy chủ.
- Mất mạng lúc học thì kết quả được giữ lại và tự gửi khi có mạng.

## Quản trị (⚙️ → 🔐 Quản trị)

- Tài khoản mặc định **admin / 123456**.
- Xem danh sách mọi người đã vượt qua level nào. Lọc theo tên, học sinh/giáo viên, lớp, "Đã qua Level N", thời gian (mọi lúc / 7 / 30 ngày).
- Bấm vào một dòng để xem từng level: số sao, ngày qua lần đầu, lần gần nhất.
- 📊 Số người qua từng level. ⬇️ Xuất Excel (CSV).
- **Đổi mật khẩu**: bấm 🔑 Đổi mật khẩu, nhập mật khẩu mới. App hiện một mã băm, chép mã vào `data.js` → `CONFIG.admin.passHash`, rồi đưa bản mới lên GitHub.
- Lưu ý bảo mật: mật khẩu admin chỉ chặn ở giao diện. Danh sách tên, lớp và level đã qua là dữ liệu công khai với mọi người dùng app (bảng xếp hạng cũng cần đọc nó). Không lưu thông tin nhạy cảm nào khác.

## Máy chủ (Firebase) — LÀM 1 LẦN

Dữ liệu nằm ở nhánh `/hello` của Realtime Database `pythonlabltt`. Luật bảo mật dùng chung một file cho cả 3 app (Python Lab, C++ Lab, HelloSchool). File `database.rules.json` ở thư mục này, ở `23_Python_Lab_Online` và ở `32_Cpp_Lab_Online` là **giống hệt nhau**: sửa thì sửa cả 3.

1. Vào https://console.firebase.google.com → dự án **pythonlabltt** → Realtime Database → tab **Rules**.
2. Xóa hết, dán toàn bộ nội dung `database.rules.json` → **Publish**.
3. Đăng nhập ẩn danh (Anonymous) đã bật sẵn từ Python Lab, không cần làm gì thêm.

Chưa làm bước này thì app vẫn luyện đọc bình thường, nhưng bảng xếp hạng báo "Máy chủ chưa cho phép" và kết quả nằm chờ trên máy.

Muốn thử mà không đụng dữ liệu thật: thêm `?backend=local` vào địa chỉ (ví dụ `http://localhost:8000/?backend=local`). Dữ liệu khi đó chỉ nằm trong trình duyệt.

## Các file

| File | Nội dung |
|---|---|
| `data.js` | **Bài học + cấu hình**: thầy cô sửa file này |
| `config.js` | Kết nối Firebase (`backend`: firebase / local / off) |
| `cloud.js` | Gửi kết quả, gộp dữ liệu theo người, tính bảng xếp hạng |
| `match.js` | So khớp câu máy nghe được với câu mẫu |
| `app.js`, `index.html`, `style.css` | Giao diện |
| `sw.js`, `manifest.json`, `icon-*.png`, `vendor/firebase` | Cài lên điện thoại, thư viện Firebase |
| `database.rules.json` | Luật bảo mật Firebase (dùng chung với 23, 32) |
| `kiem_thu/test.html` | Trang kiểm thử |
| `Ma_QR_HelloSchool.png` | Mã QR mở app |

## Thử trên máy tính

```
python -m http.server 8000
```
- Mở http://localhost:8000 bằng Chrome và cho phép micro.
- Kiểm thử: http://localhost:8000/kiem_thu/test.html (tiêu đề trang phải là `PASS 102/102`).

Điện thoại **không** dùng được qua địa chỉ `http://192.168...` vì micro bắt buộc phải có https.

## Soạn bài (`data.js`)

```js
{ tier: 'Trung cấp', title: 'Con vật', desc: 'Tên các con vật', icon: '🐶',
  items: [
    { en: 'dog', vi: 'con chó', pic: '🐶' },
    ...
  ] }
```
- Thêm level: chép một khối `{ ... }` rồi sửa nội dung. Level xếp theo thứ tự trong danh sách.
- `tier` là nhóm hiện trên màn hình chính. Bỏ trống thì theo level đứng trước.
- **Không chèn level vào giữa danh sách** khi đã có học sinh học: bảng xếp hạng lưu theo số thứ tự level. Thêm level mới thì thêm vào **cuối**.
- `CONFIG.passRate = 0.8`: phải đúng 80% số câu mới qua level. `tries = 3`: mỗi câu được đọc 3 lần.
- `CONFIG.teacherCode`: mã mở mọi level trên 1 máy (⚙️ → Mở khóa). **Hãy đổi mã mặc định `2468`.**
- Sửa bài xong, tăng `VERSION` trong `sw.js` (`'v5'` → `'v6'`) để máy học sinh lấy bản mới.

## Cách chấm

- Máy trả về tối đa 5 phương án nghe được, app lấy phương án khớp nhất với câu mẫu.
- Câu **≤ 3 từ phải đúng hết, không được thừa từ** (đề "Sorry" mà đọc "I am sorry" là sai).
- Câu dài hơn: từ thiếu, sai, thừa đều trừ điểm, phải khớp ≥ `CONFIG.sentenceRate` (85%):
  - câu ≤ 6 từ phải đúng hết
  - câu ≥ 7 từ được lệch 1 từ

  Từ đọc sai được tô đỏ, từ thừa được báo riêng.
- Coi là giống nhau:
  - từ đồng âm (two/to, red/read, colour/color, practise/practice…)
  - số (3 = three, 21 = twenty-one, 10,000 = ten thousand)
  - giờ (7:00 = seven o'clock, 9:30 = nine thirty)
  - số thứ tự (2nd = second)
  - viết tắt (I'm = I am)
  - từ ghép viết liền hoặc rời (goodbye = good bye)
- Mạo từ **a/an đứng đầu** (a pen, an elephant) mà máy bỏ sót thì không trừ điểm. Đọc thành từ khác (the pen) vẫn sai.
- Không tính "gần giống": teacher ≠ teachers. Tiếng ậm ừ (uh, um) và lặp lại liền nhau (nói vấp) không bị tính là thừa.
- Lần đọc không nghe thấy gì thì không bị trừ lượt.
- Từ đọc sai bắt đầu bằng **p / t / k / c** thì app nhắc **bật hơi mạnh**. Người Việt đọc các âm này không bật hơi nên máy hay nghe nhầm (pen → ten).

**Soạn từ đơn**: nên viết kèm mạo từ (`a pen`, `my father`) thay vì `pen` đứng một mình. Từ đơn không có ngữ cảnh nên máy nhận diện dễ đoán nhầm sang từ hay gặp hơn (pen → ten).

## Giới hạn

- **Cần internet**: Chrome và Safari gửi giọng nói lên máy chủ của hãng để nhận diện.
- Đây là **"máy nghe ra chữ gì"**, không phải chấm phát âm từng âm.
- Không chạy trong trình duyệt của Zalo/Facebook (app tự nhắc mở bằng Chrome/Safari). Firefox không hỗ trợ.
- Ai cũng có thể gõ tên của người khác. Đây là app luyện tập, không phải thi.
