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
  teacherCode: '2468', // mã giáo viên: mở khóa mọi level trên 1 máy để kiểm tra bài
  // Trang quản trị: tài khoản admin. Mật khẩu lưu dạng mã băm SHA-256 (mặc định 123456).
  // Đổi mật khẩu: vào Quản trị → "Đổi mật khẩu" để lấy mã băm mới, rồi chép mã vào passHash.
  admin: { user: 'admin', passHash: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92' }
};

/* tier: nhóm độ khó hiện trên màn hình chính (Cơ bản / Trung cấp / Nâng cao).
   Level nào không ghi tier thì theo tier của level đứng trước. */
var LEVELS = [
  {
    tier: 'Cơ bản', title: 'Chào hỏi', desc: 'Từ và câu chào hỏi đơn giản', icon: '👋',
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
    title: 'Đồ dùng học tập', desc: 'Những vật quen thuộc trong lớp (a pen, a book…)', icon: '🎒',
    items: [
      { en: 'a book', vi: 'một quyển sách', pic: '📕' },
      { en: 'a pen', vi: 'một cái bút mực', pic: '🖊️' },
      { en: 'a pencil', vi: 'một cái bút chì', pic: '✏️' },
      { en: 'a ruler', vi: 'một cái thước kẻ', pic: '📏' },
      { en: 'a bag', vi: 'một cái cặp sách', pic: '🎒' },
      { en: 'a desk', vi: 'một cái bàn học', pic: '🪑' },
      { en: 'the board', vi: 'cái bảng (trong lớp)', pic: '🟩' },
      { en: 'a teacher', vi: 'một giáo viên', pic: '👩‍🏫' },
      { en: 'my school', vi: 'trường của tôi', pic: '🏫' },
      { en: 'a computer', vi: 'một cái máy tính', pic: '💻' }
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
      { en: 'a dog', vi: 'một con chó', pic: '🐶' },
      { en: 'a cat', vi: 'một con mèo', pic: '🐱' },
      { en: 'a bird', vi: 'một con chim', pic: '🐦' },
      { en: 'a fish', vi: 'một con cá', pic: '🐟' },
      { en: 'a chicken', vi: 'một con gà', pic: '🐔' },
      { en: 'an elephant', vi: 'một con voi', pic: '🐘' },
      { en: 'a monkey', vi: 'một con khỉ', pic: '🐒' },
      { en: 'a tiger', vi: 'một con hổ', pic: '🐯' },
      { en: 'a rabbit', vi: 'một con thỏ', pic: '🐰' },
      { en: 'a horse', vi: 'một con ngựa', pic: '🐴' }
    ]
  },
  {
    title: 'Gia đình', desc: 'Các thành viên trong gia đình', icon: '👨‍👩‍👧',
    items: [
      { en: 'my father', vi: 'bố của tôi', pic: '👨' },
      { en: 'my mother', vi: 'mẹ của tôi', pic: '👩' },
      { en: 'my brother', vi: 'anh/em trai của tôi', pic: '👦' },
      { en: 'my sister', vi: 'chị/em gái của tôi', pic: '👧' },
      { en: 'my grandfather', vi: 'ông của tôi', pic: '👴' },
      { en: 'my grandmother', vi: 'bà của tôi', pic: '👵' },
      { en: 'a baby', vi: 'một em bé', pic: '👶' },
      { en: 'my family', vi: 'gia đình của tôi', pic: '👨‍👩‍👧' },
      { en: 'my big brother', vi: 'anh trai của tôi', pic: '👦' },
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
  },

  // ===================== TRUNG CẤP: giao tiếp hằng ngày ở trường =====================
  {
    tier: 'Trung cấp', title: 'Thầy cô nói trong lớp', desc: 'Hiểu và nhắc lại lời thầy cô', icon: '👩‍🏫',
    items: [
      { en: 'Listen carefully.', vi: 'Nghe kỹ nhé.', pic: '👂' },
      { en: 'Look at the board.', vi: 'Nhìn lên bảng.', pic: '🟩' },
      { en: 'Work in pairs.', vi: 'Làm việc theo cặp.', pic: '👫' },
      { en: 'Be quiet, please.', vi: 'Giữ trật tự nào.', pic: '🤫' },
      { en: 'Raise your hand.', vi: 'Giơ tay lên.', pic: '✋' },
      { en: 'Turn to page ten.', vi: 'Mở sang trang 10.', pic: '📖' },
      { en: 'Hand in your homework.', vi: 'Nộp bài tập về nhà.', pic: '📝' },
      { en: 'Repeat after me.', vi: 'Nhắc lại theo thầy/cô.', pic: '🔁' },
      { en: "Let's start the lesson.", vi: 'Chúng ta bắt đầu bài học.', pic: '🔔' },
      { en: 'Time is up.', vi: 'Hết giờ rồi.', pic: '⏰' }
    ]
  },
  {
    tier: 'Trung cấp', title: 'Xin phép và hỏi thầy cô', desc: 'Câu học sinh hay nói với thầy cô', icon: '🙋',
    items: [
      { en: 'May I go out?', vi: 'Em xin phép ra ngoài ạ?', pic: '🚪' },
      { en: 'May I go to the toilet?', vi: 'Em xin phép đi vệ sinh ạ?', pic: '🚻' },
      { en: 'Can you say that again, please?', vi: 'Thầy/cô nói lại được không ạ?', pic: '🔁' },
      { en: "I don't understand.", vi: 'Em không hiểu ạ.', pic: '🤔' },
      { en: 'How do you spell it?', vi: 'Từ đó đánh vần thế nào ạ?', pic: '🔤' },
      { en: 'What does this word mean?', vi: 'Từ này nghĩa là gì ạ?', pic: '❓' },
      { en: 'Can I borrow your pen?', vi: 'Cho mình mượn bút được không?', pic: '🖊️' },
      { en: "Sorry, I'm late.", vi: 'Em xin lỗi, em đến muộn.', pic: '🏃' },
      { en: 'I forgot my book.', vi: 'Em quên sách ạ.', pic: '📕' },
      { en: 'I have finished.', vi: 'Em làm xong rồi ạ.', pic: '✅' }
    ]
  },
  {
    tier: 'Trung cấp', title: 'Môn học và thời khóa biểu', desc: 'Nói về môn học, giờ học', icon: '🗓️',
    items: [
      { en: 'What subjects do you have today?', vi: 'Hôm nay bạn học những môn gì?', pic: '📚' },
      { en: 'I have Maths and English today.', vi: 'Hôm nay mình học Toán và Tiếng Anh.', pic: '➗' },
      { en: 'My favourite subject is Science.', vi: 'Môn mình thích nhất là Khoa học.', pic: '🔬' },
      { en: 'What time does the class start?', vi: 'Mấy giờ vào học?', pic: '⏰' },
      { en: "The class starts at seven o'clock.", vi: 'Lớp học bắt đầu lúc 7 giờ.', pic: '🕖' },
      { en: 'We have a break at nine thirty.', vi: 'Chúng mình ra chơi lúc 9 giờ 30.', pic: '🕤' },
      { en: 'I have English on Monday and Friday.', vi: 'Mình học Tiếng Anh vào thứ Hai và thứ Sáu.', pic: '📅' },
      { en: 'Our timetable is on the wall.', vi: 'Thời khóa biểu ở trên tường.', pic: '🗓️' },
      { en: 'We study Literature in the morning.', vi: 'Chúng mình học Ngữ văn buổi sáng.', pic: '📖' },
      { en: 'School finishes at eleven fifteen.', vi: 'Trường tan học lúc 11 giờ 15.', pic: '🏫' }
    ]
  },
  {
    tier: 'Trung cấp', title: 'Bạn bè ở trường', desc: 'Rủ bạn chơi, học cùng nhau', icon: '🧑‍🤝‍🧑',
    items: [
      { en: 'Do you want to play with me?', vi: 'Bạn có muốn chơi với mình không?', pic: '🤾' },
      { en: "Let's play football at break time.", vi: 'Giờ ra chơi mình đá bóng nhé.', pic: '⚽' },
      { en: 'Can I sit here?', vi: 'Mình ngồi đây được không?', pic: '🪑' },
      { en: "What's your favourite food?", vi: 'Món ăn bạn thích nhất là gì?', pic: '🍜' },
      { en: 'Can you help me with this exercise?', vi: 'Bạn giúp mình bài tập này được không?', pic: '📝' },
      { en: "Let's do our homework together.", vi: 'Mình cùng làm bài tập nhé.', pic: '👫' },
      { en: 'Well done!', vi: 'Giỏi lắm!', pic: '👏' },
      { en: "Don't worry, you can do it.", vi: 'Đừng lo, bạn làm được mà.', pic: '💪' },
      { en: 'Whose pencil is this?', vi: 'Bút chì này của ai?', pic: '✏️' },
      { en: "It's my turn.", vi: 'Đến lượt mình rồi.', pic: '🎲' }
    ]
  },
  {
    tier: 'Trung cấp', title: 'Căng tin và giờ ra chơi', desc: 'Mua đồ ăn, nước uống', icon: '🥪',
    items: [
      { en: "I'm hungry.", vi: 'Mình đói rồi.', pic: '😋' },
      { en: "I'm thirsty.", vi: 'Mình khát nước.', pic: '🥤' },
      { en: "Let's go to the canteen.", vi: 'Mình đi căng tin nhé.', pic: '🏪' },
      { en: "I'd like a sandwich, please.", vi: 'Cho cháu một cái bánh mì kẹp ạ.', pic: '🥪' },
      { en: 'How much is it?', vi: 'Cái này bao nhiêu tiền ạ?', pic: '💰' },
      { en: "It's ten thousand dong.", vi: 'Mười nghìn đồng.', pic: '💵' },
      { en: 'Can I have some water, please?', vi: 'Cho cháu xin ít nước ạ.', pic: '💧' },
      { en: 'Here you are.', vi: 'Của bạn đây.', pic: '🤲' },
      { en: 'Thank you very much.', vi: 'Cảm ơn rất nhiều.', pic: '🙏' },
      { en: "Let's go back to class.", vi: 'Mình về lớp thôi.', pic: '🏫' }
    ]
  },
  {
    tier: 'Trung cấp', title: 'Sức khỏe và cảm xúc', desc: 'Nói khi mệt, ốm, vui, lo lắng', icon: '🩺',
    items: [
      { en: 'I feel sick.', vi: 'Em thấy mệt (ốm) ạ.', pic: '🤒' },
      { en: 'I have a headache.', vi: 'Em bị đau đầu.', pic: '🤕' },
      { en: 'Can I go to the school nurse?', vi: 'Em xuống phòng y tế được không ạ?', pic: '🏥' },
      { en: "I'm tired today.", vi: 'Hôm nay mình mệt.', pic: '😩' },
      { en: 'Are you OK?', vi: 'Bạn có sao không?', pic: '🤝' },
      { en: "I'm very happy today.", vi: 'Hôm nay mình rất vui.', pic: '😄' },
      { en: "I'm a little nervous about the test.", vi: 'Mình hơi lo về bài kiểm tra.', pic: '😬' },
      { en: 'Take care of yourself.', vi: 'Giữ gìn sức khỏe nhé.', pic: '💚' },
      { en: 'I hope you feel better soon.', vi: 'Mong bạn sớm khỏe lại.', pic: '🌻' },
      { en: "Don't be sad.", vi: 'Đừng buồn nhé.', pic: '🤗' }
    ]
  },

  // ===================== NÂNG CAO: câu dài, lịch sự, trình bày ý kiến =====================
  {
    tier: 'Nâng cao', title: 'Thư viện, phòng máy, câu lạc bộ', desc: 'Nội quy và hoạt động ở các phòng', icon: '💻',
    items: [
      { en: 'Where is the library?', vi: 'Thư viện ở đâu?', pic: '📚' },
      { en: "It's next to the computer room.", vi: 'Nó ở cạnh phòng máy tính.', pic: '💻' },
      { en: 'Can I borrow this book?', vi: 'Em mượn quyển sách này được không ạ?', pic: '📗' },
      { en: 'Please return it next week.', vi: 'Tuần sau nhớ trả nhé.', pic: '📅' },
      { en: 'Please turn off the computer.', vi: 'Hãy tắt máy tính.', pic: '🖥️' },
      { en: 'Save your work before you leave.', vi: 'Lưu bài trước khi ra về.', pic: '💾' },
      { en: "I'm in the English club.", vi: 'Mình ở câu lạc bộ tiếng Anh.', pic: '🗣️' },
      { en: 'The club meets on Thursday afternoon.', vi: 'Câu lạc bộ họp vào chiều thứ Năm.', pic: '📆' },
      { en: "Let's practise speaking English.", vi: 'Cùng luyện nói tiếng Anh nào.', pic: '💬' },
      { en: 'Please keep the room clean.', vi: 'Hãy giữ phòng sạch sẽ.', pic: '🧹' }
    ]
  },
  {
    tier: 'Nâng cao', title: 'Kiểm tra và bài tập', desc: 'Nói về bài kiểm tra, điểm số', icon: '📝',
    items: [
      { en: 'We have a test tomorrow.', vi: 'Ngày mai chúng mình có bài kiểm tra.', pic: '📝' },
      { en: 'Did you do your homework?', vi: 'Bạn đã làm bài tập về nhà chưa?', pic: '📒' },
      { en: 'I got a good mark in English.', vi: 'Mình được điểm tốt môn Tiếng Anh.', pic: '💯' },
      { en: 'I need to study harder.', vi: 'Mình cần học chăm hơn.', pic: '📖' },
      { en: 'Please check your answers carefully.', vi: 'Hãy kiểm tra kỹ câu trả lời.', pic: '🔍' },
      { en: 'Write your name on the paper.', vi: 'Ghi tên vào giấy.', pic: '✍️' },
      { en: 'You have fifteen minutes left.', vi: 'Các em còn 15 phút.', pic: '⏳' },
      { en: 'Can you explain this question again?', vi: 'Thầy/cô giảng lại câu này được không ạ?', pic: '❓' },
      { en: 'I made a mistake in question three.', vi: 'Em làm sai câu 3.', pic: '❌' },
      { en: 'The teacher gave us a lot of homework.', vi: 'Thầy/cô cho chúng mình nhiều bài tập.', pic: '📚' }
    ]
  },
  {
    tier: 'Nâng cao', title: 'Hỏi đường trong trường', desc: 'Chỉ đường đến các phòng', icon: '🧭',
    items: [
      { en: "Excuse me, where is the teachers' room?", vi: 'Xin lỗi, phòng giáo viên ở đâu ạ?', pic: '🚪' },
      { en: 'Go straight and turn left.', vi: 'Đi thẳng rồi rẽ trái.', pic: '⬆️' },
      { en: 'The office is on the second floor.', vi: 'Văn phòng ở tầng hai.', pic: '🏢' },
      { en: 'The toilets are at the end of the corridor.', vi: 'Nhà vệ sinh ở cuối hành lang.', pic: '🚻' },
      { en: 'The gym is behind the main building.', vi: 'Nhà thể chất ở sau dãy nhà chính.', pic: '🏀' },
      { en: 'Our classroom is opposite the library.', vi: 'Lớp mình đối diện thư viện.', pic: '🏫' },
      { en: 'Could you show me the way to the school yard?', vi: 'Bạn chỉ mình đường ra sân trường được không?', pic: '🗺️' },
      { en: 'Is the canteen far from here?', vi: 'Căng tin có xa đây không?', pic: '🏪' },
      { en: "It's on your right.", vi: 'Nó ở bên phải bạn.', pic: '➡️' },
      { en: 'Follow me, please.', vi: 'Đi theo mình nhé.', pic: '🚶' }
    ]
  },
  {
    tier: 'Nâng cao', title: 'Trao đổi lịch sự với thầy cô', desc: 'Câu dài, lịch sự hơn', icon: '🤝',
    items: [
      { en: 'Excuse me, teacher. Could I ask you a question?', vi: 'Thưa thầy/cô, em hỏi một câu được không ạ?', pic: '🙋' },
      { en: 'Could you speak more slowly, please?', vi: 'Thầy/cô nói chậm hơn được không ạ?', pic: '🐢' },
      { en: "I'm sorry, I didn't hear what you said.", vi: 'Em xin lỗi, em không nghe rõ ạ.', pic: '👂' },
      { en: 'Would you mind checking my essay?', vi: 'Thầy/cô xem giúp em bài viết được không ạ?', pic: '📄' },
      { en: 'I was absent yesterday because I was ill.', vi: 'Hôm qua em nghỉ vì bị ốm ạ.', pic: '🤒' },
      { en: 'What should we prepare for the next lesson?', vi: 'Bài sau chúng em cần chuẩn bị gì ạ?', pic: '🎒' },
      { en: 'Thank you for your help, teacher.', vi: 'Em cảm ơn thầy/cô đã giúp ạ.', pic: '🙏' },
      { en: 'Could I hand in my homework tomorrow?', vi: 'Em nộp bài vào ngày mai được không ạ?', pic: '📝' },
      { en: "I'd like to join the school football team.", vi: 'Em muốn vào đội bóng đá của trường.', pic: '⚽' },
      { en: 'What time is the meeting this afternoon?', vi: 'Buổi họp chiều nay mấy giờ ạ?', pic: '🕒' }
    ]
  },
  {
    tier: 'Nâng cao', title: 'Hoạt động và sự kiện', desc: 'Hội thao, dã ngoại, lễ hội', icon: '🎉',
    items: [
      { en: 'Our school has a sports day every year.', vi: 'Trường mình có ngày hội thể thao hằng năm.', pic: '🏃' },
      { en: 'We are going on a school trip next month.', vi: 'Tháng sau chúng mình đi dã ngoại.', pic: '🚌' },
      { en: 'I took part in the English speaking contest.', vi: 'Mình đã tham gia cuộc thi nói tiếng Anh.', pic: '🎤' },
      { en: 'Our class won the first prize.', vi: 'Lớp mình đạt giải nhất.', pic: '🏆' },
      { en: 'We planted trees in the school garden.', vi: 'Chúng mình trồng cây ở vườn trường.', pic: '🌳' },
      { en: 'The school festival will be held on Saturday.', vi: 'Lễ hội trường sẽ tổ chức vào thứ Bảy.', pic: '🎪' },
      { en: 'Everyone should wear the school uniform on Monday.', vi: 'Thứ Hai mọi người nên mặc đồng phục.', pic: '👕' },
      { en: "Let's decorate our classroom for Teachers' Day.", vi: 'Cùng trang trí lớp cho Ngày Nhà giáo nhé.', pic: '💐' },
      { en: 'We raised money to help poor students.', vi: 'Chúng mình quyên góp giúp học sinh nghèo.', pic: '❤️' },
      { en: "I'm proud of my school.", vi: 'Mình tự hào về trường mình.', pic: '🏫' }
    ]
  },
  {
    tier: 'Nâng cao', title: 'Thuyết trình và nêu ý kiến', desc: 'Khó nhất: câu dài, liền mạch', icon: '🎙️',
    items: [
      { en: "Good morning, everyone. Today I'm going to talk about my school.", vi: 'Chào mọi người. Hôm nay mình sẽ nói về trường của mình.', pic: '🎙️' },
      { en: 'First of all, let me introduce myself.', vi: 'Trước hết, cho phép mình giới thiệu bản thân.', pic: '🙋' },
      { en: 'In my opinion, students should read more books.', vi: 'Theo mình, học sinh nên đọc sách nhiều hơn.', pic: '📚' },
      { en: 'I agree with you, but I have a different idea.', vi: 'Mình đồng ý với bạn, nhưng mình có ý khác.', pic: '💡' },
      { en: 'We should save water and electricity at school.', vi: 'Chúng ta nên tiết kiệm nước và điện ở trường.', pic: '💧' },
      { en: 'I think group work helps us learn from each other.', vi: 'Mình nghĩ làm việc nhóm giúp chúng ta học hỏi lẫn nhau.', pic: '👥' },
      { en: 'Learning a foreign language opens many doors.', vi: 'Học ngoại ngữ mở ra nhiều cơ hội.', pic: '🚪' },
      { en: 'If I were a teacher, I would make lessons more fun.', vi: 'Nếu là giáo viên, mình sẽ làm bài học vui hơn.', pic: '👩‍🏫' },
      { en: "Practice makes perfect, so let's keep trying.", vi: 'Có công mài sắt có ngày nên kim, cố gắng tiếp nhé.', pic: '💪' },
      { en: 'Thank you for listening. Do you have any questions?', vi: 'Cảm ơn mọi người đã lắng nghe. Có ai có câu hỏi không?', pic: '🙏' }
    ]
  }
];
