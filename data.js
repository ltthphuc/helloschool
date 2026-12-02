/* ===== CẤU HÌNH + BÀI HỌC — thầy cô sửa trực tiếp file này =====
   Mỗi level: title (tên), desc (mô tả), icon, items (danh sách câu).
   Mỗi câu:   en (tiếng Anh cần đọc), vi (nghĩa), pic (emoji/hình, có thể bỏ trống).
   Sửa xong: tăng số VERSION trong sw.js để điện thoại học sinh tải bản mới. */

var CONFIG = {
  passRate: 0.8,      // phải đọc đúng ≥ 80% số câu trong level mới mở level sau
  sentenceRate: 0.85, // mỗi câu: phải khớp ≥ 85% (từ thiếu, sai, thừa đều trừ).
                      // Câu ≤ 6 từ thực tế phải đúng hết; câu ≥ 7 từ được sai/thiếu/thừa 1 từ.
                      // Câu ≤ 3 từ luôn phải đúng hết. Đặt 1 = mọi câu phải đúng tuyệt đối.
  tries: 3,           // mỗi câu được đọc tối đa 3 lần
  teacherCode: '2468' // mã giáo viên: mở khóa mọi level để kiểm tra bài
};

var LEVELS = [
  {
    title: 'Chào hỏi', desc: 'Từ và câu chào hỏi đơn giản', icon: '👋',
    items: [
      { en: 'Hello', vi: 'Xin chào', pic: '👋' },
      { en: 'Hi', vi: 'Chào', pic: '🙋' },
      { en: 'Goodbye', vi: 'Tạm biệt', pic: '👋' },
      { en: 'Thank you', vi: 'Cảm ơn', pic: '🙏' },
      { en: 'Sorry', vi: 'Xin lỗi', pic: '😔' },
      { en: 'Yes', vi: 'Vâng / Có', pic: '👍' },
      { en: 'No', vi: 'Không', pic: '👎' },
      { en: 'Good morning', vi: 'Chào buổi sáng', pic: '🌅' },
      { en: 'Good night', vi: 'Chúc ngủ ngon', pic: '🌙' },
      { en: 'Please', vi: 'Làm ơn', pic: '🤲' }
    ]
  },
  {
    title: 'Đồ dùng học tập', desc: 'Những vật quen thuộc trong lớp', icon: '🎒',
    items: [
      { en: 'book', vi: 'quyển sách', pic: '📕' },
      { en: 'pen', vi: 'bút mực', pic: '🖊️' },
      { en: 'pencil', vi: 'bút chì', pic: '✏️' },
      { en: 'ruler', vi: 'thước kẻ', pic: '📏' },
      { en: 'bag', vi: 'cặp sách', pic: '🎒' },
      { en: 'desk', vi: 'bàn học', pic: '🪑' },
      { en: 'board', vi: 'cái bảng', pic: '🟩' },
      { en: 'teacher', vi: 'giáo viên', pic: '👩‍🏫' },
      { en: 'school', vi: 'trường học', pic: '🏫' },
      { en: 'computer', vi: 'máy tính', pic: '💻' }
    ]
  },
  {
    title: 'Màu sắc và con số', desc: 'Màu sắc, số đếm từ 1 đến 20', icon: '🎨',
    items: [
      { en: 'red', vi: 'màu đỏ', pic: '🔴' },
      { en: 'blue', vi: 'màu xanh dương', pic: '🔵' },
      { en: 'green', vi: 'màu xanh lá', pic: '🟢' },
      { en: 'yellow', vi: 'màu vàng', pic: '🟡' },
      { en: 'black', vi: 'màu đen', pic: '⚫' },
      { en: 'white', vi: 'màu trắng', pic: '⚪' },
      { en: 'three', vi: 'số 3', pic: '3️⃣' },
      { en: 'seven', vi: 'số 7', pic: '7️⃣' },
      { en: 'twelve', vi: 'số 12', pic: '🔢' },
      { en: 'twenty', vi: 'số 20', pic: '🔢' }
    ]
  },
  {
    title: 'Con vật', desc: 'Tên các con vật', icon: '🐶',
    items: [
      { en: 'dog', vi: 'con chó', pic: '🐶' },
      { en: 'cat', vi: 'con mèo', pic: '🐱' },
      { en: 'bird', vi: 'con chim', pic: '🐦' },
      { en: 'fish', vi: 'con cá', pic: '🐟' },
      { en: 'chicken', vi: 'con gà', pic: '🐔' },
      { en: 'elephant', vi: 'con voi', pic: '🐘' },
      { en: 'monkey', vi: 'con khỉ', pic: '🐒' },
      { en: 'tiger', vi: 'con hổ', pic: '🐯' },
      { en: 'rabbit', vi: 'con thỏ', pic: '🐰' },
      { en: 'horse', vi: 'con ngựa', pic: '🐴' }
    ]
  },
  {
    title: 'Gia đình', desc: 'Các thành viên trong gia đình', icon: '👨‍👩‍👧',
    items: [
      { en: 'father', vi: 'bố', pic: '👨' },
      { en: 'mother', vi: 'mẹ', pic: '👩' },
      { en: 'brother', vi: 'anh/em trai', pic: '👦' },
      { en: 'sister', vi: 'chị/em gái', pic: '👧' },
      { en: 'grandfather', vi: 'ông', pic: '👴' },
      { en: 'grandmother', vi: 'bà', pic: '👵' },
      { en: 'baby', vi: 'em bé', pic: '👶' },
      { en: 'family', vi: 'gia đình', pic: '👨‍👩‍👧' },
      { en: 'my father', vi: 'bố của tôi', pic: '👨' },
      { en: 'my little sister', vi: 'em gái của tôi', pic: '👧' }
    ]
  },
  {
    title: 'Cụm từ ngắn', desc: 'Cụm 2–4 từ dùng hằng ngày', icon: '💬',
    items: [
      { en: 'How are you?', vi: 'Bạn khỏe không?', pic: '🙂' },
      { en: 'I am fine.', vi: 'Tôi khỏe.', pic: '😊' },
      { en: 'Nice to meet you.', vi: 'Rất vui được gặp bạn.', pic: '🤝' },
      { en: 'See you later.', vi: 'Hẹn gặp lại.', pic: '👋' },
      { en: 'Sit down, please.', vi: 'Mời ngồi xuống.', pic: '🪑' },
      { en: 'Stand up, please.', vi: 'Mời đứng lên.', pic: '🧍' },
      { en: 'Open your book.', vi: 'Mở sách ra.', pic: '📖' },
      { en: 'Close your book.', vi: 'Gấp sách lại.', pic: '📕' },
      { en: 'May I come in?', vi: 'Em vào lớp được không ạ?', pic: '🚪' },
      { en: 'Happy birthday!', vi: 'Chúc mừng sinh nhật!', pic: '🎂' }
    ]
  },
  {
    title: 'Câu giới thiệu', desc: 'Giới thiệu bản thân', icon: '🙋',
    items: [
      { en: 'What is your name?', vi: 'Bạn tên là gì?', pic: '❓' },
      { en: 'My name is Nam.', vi: 'Tên tôi là Nam.', pic: '🧒' },
      { en: 'How old are you?', vi: 'Bạn bao nhiêu tuổi?', pic: '🎂' },
      { en: 'I am eleven years old.', vi: 'Tôi 11 tuổi.', pic: '🔢' },
      { en: 'Where do you live?', vi: 'Bạn sống ở đâu?', pic: '🏠' },
      { en: 'I live in Vietnam.', vi: 'Tôi sống ở Việt Nam.', pic: '🇻🇳' },
      { en: 'I am a student.', vi: 'Tôi là học sinh.', pic: '🧑‍🎓' },
      { en: 'I like English.', vi: 'Tôi thích tiếng Anh.', pic: '❤️' },
      { en: 'This is my friend.', vi: 'Đây là bạn của tôi.', pic: '🧑‍🤝‍🧑' },
      { en: 'I go to school by bike.', vi: 'Tôi đi học bằng xe đạp.', pic: '🚲' }
    ]
  },
  {
    title: 'Câu dài hơn', desc: 'Câu 6–9 từ, đọc liền mạch', icon: '📜',
    items: [
      { en: 'My favourite colour is blue.', vi: 'Màu tôi thích nhất là xanh dương.', pic: '🔵' },
      { en: 'I get up at six o\'clock every morning.', vi: 'Tôi dậy lúc 6 giờ mỗi sáng.', pic: '⏰' },
      { en: 'My mother is a good teacher.', vi: 'Mẹ tôi là một giáo viên giỏi.', pic: '👩‍🏫' },
      { en: 'We play football after school.', vi: 'Chúng tôi chơi bóng đá sau giờ học.', pic: '⚽' },
      { en: 'There are thirty students in my class.', vi: 'Lớp tôi có 30 học sinh.', pic: '🏫' },
      { en: 'I can swim but I cannot dance.', vi: 'Tôi biết bơi nhưng không biết nhảy.', pic: '🏊' },
      { en: 'It is sunny and hot today.', vi: 'Hôm nay trời nắng và nóng.', pic: '☀️' },
      { en: 'Can you help me, please?', vi: 'Bạn giúp tôi được không?', pic: '🙏' },
      { en: 'I usually read books in the evening.', vi: 'Tôi thường đọc sách vào buổi tối.', pic: '📚' },
      { en: 'Learning English is fun and useful.', vi: 'Học tiếng Anh vui và có ích.', pic: '🌟' }
    ]
  }
];
