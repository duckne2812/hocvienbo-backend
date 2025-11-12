const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ===== FILE LƯU DỮ LIỆU =====
const DATA_FILE = path.join(__dirname, "assignments.json");
const USERS_FILE = path.join(__dirname, "users.json");

// ===== MIDDLEWARE =====
app.use(cors());            // cho phép gọi từ GitHub Pages / domain khác
app.use(express.json());    // đọc JSON body

// ===== HÀM XỬ LÝ ASSIGNMENTS =====
function loadAssignmentsFromFile() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Lỗi đọc assignments.json:", err);
  }

  // nếu chưa có file thì trả về dữ liệu mặc định
  return [
    {
      id: 1,
      title: "BÀI TẬP VẼ MẠNG VÀ XÂU KÝ TỰ.cpp",
      subject: "Lập trình C++ cho Bò non",
      submitCount: 0,
      deadline: "2025-11-16T16:14:00",
      status: "not_submitted",
    },
    {
      id: 2,
      title: "bo-profile.html",
      subject: "Web Bò 101",
      submitCount: 1,
      deadline: "2025-11-25T23:59:00",
      status: "submitted",
    },
    {
      id: 3,
      title: "Nhật ký Bò ngày đầu nhập học.docx",
      subject: "Bò 101 – Nhập môn Bò Học",
      submitCount: 0,
      deadline: "2025-11-20T21:00:00",
      status: "not_submitted",
    },
  ];
}

function saveAssignmentsToFile(assignments) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(assignments, null, 2), "utf8");
  } catch (err) {
    console.error("Lỗi ghi assignments.json:", err);
  }
}

// ===== HÀM XỬ LÝ USERS =====
function loadUsersFromFile() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, "utf8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Lỗi đọc users.json:", err);
  }

  // nếu chưa có file thì tạo sẵn 1 user demo
  return [
    {
      username: "duc",
      password: "123456",
      fullName: "Nguyễn Đức",
      studentId: "B2025HVBO001",
    },
  ];
}

function saveUsersToFile(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
  } catch (err) {
    console.error("Lỗi ghi users.json:", err);
  }
}

// ===== BIẾN TOÀN CỤC =====
let USERS = loadUsersFromFile();
let ASSIGNMENTS = loadAssignmentsFromFile();

// ===== API LOGIN =====
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = USERS.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });
  }

  res.json({
    username: user.username,
    fullName: user.fullName,
    studentId: user.studentId,
  });
});

// ===== API REGISTER =====
app.post("/api/register", (req, res) => {
  const { username, password, fullName } = req.body;

  if (!username || !password || !fullName) {
    return res.status(400).json({ message: "Thiếu thông tin" });
  }

  const existing = USERS.find((u) => u.username === username);
  if (existing) {
    return res.status(400).json({ message: "Tên đăng nhập đã tồn tại" });
  }

  const newUser = {
    username,
    password,
    fullName,
    studentId: "B" + Date.now(), // demo: mã SV tạo theo thời gian
  };

  USERS.push(newUser);
  saveUsersToFile(USERS);

  res.status(201).json({
    username: newUser.username,
    fullName: newUser.fullName,
    studentId: newUser.studentId,
  });
});

// ===== API LẤY DANH SÁCH BÀI TẬP =====
app.get("/api/assignments", (req, res) => {
  res.json(ASSIGNMENTS);
});

// ===== API NỘP BÀI =====
app.post("/api/assignments/:id/submit", (req, res) => {
  const id = Number(req.params.id);
  const assignment = ASSIGNMENTS.find((a) => a.id === id);

  if (!assignment) {
    return res.status(404).json({ message: "Không tìm thấy bài tập" });
  }

  assignment.status = "submitted";
  assignment.submitCount = (assignment.submitCount || 0) + 1;

  saveAssignmentsToFile(ASSIGNMENTS);

  res.json(assignment);
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Backend Học viện Bò chạy ở http://localhost:${PORT}`);
});
