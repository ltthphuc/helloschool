/* Cấu hình máy chủ lưu bảng xếp hạng (dùng chung dự án Firebase pythonlabltt với Python Lab / C++ Lab).
   backend: 'firebase'  chạy thật (cần dán luật trong database.rules.json của 23_Python_Lab_Online lên Firebase)
            'local'     chế độ thử: dữ liệu chỉ nằm trong trình duyệt này
            'off'       tắt hẳn: không có bảng xếp hạng, không quản trị */
window.HELLO_CONFIG = {
  backend: 'firebase',
  dbPrefix: 'hello',   // dữ liệu nằm ở nhánh /hello của cơ sở dữ liệu
  firebase: {
    apiKey: 'AIzaSyBlDFlafEwAeSuOiNElkPGX44ne07j8bPo',
    authDomain: 'pythonlabltt.firebaseapp.com',
    databaseURL: 'https://pythonlabltt-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'pythonlabltt',
    appId: '1:102251803685:web:d2d6ffa09242810a607bcc'
  }
};
