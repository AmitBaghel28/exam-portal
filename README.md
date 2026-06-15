<h1 align="center">🎓 Online Exam Portal</h1>

<p align="center">
  A secure, full-stack online examination system built with the MERN Stack
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
</p>

<p align="center">
  <a href="https://online-exam-portal-seven-rho.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/🌐 Live Demo-4CAF50?style=for-the-badge" />
  </a>
  <a href="https://github.com/AmitBaghel28/exam-portal" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white" />
  </a>
</p>

---

## 📸 Screenshots

### Login Page


![Login Page](screenshots/login.png)



### Student Dashboard


![Student Dashboard](screenshots/student-dashboard.png)



### Exam Page


![Exam Page](screenshots/exam-page.png)



### Result Page


![Result Page](screenshots/result.png)



### Admin Dashboard


![Admin Dashboard](screenshots/admin-dashboard.png)



### Create Exam


![Create Exam](screenshots/create-exam.png)



---

## ✨ Features

- 🔐 **JWT Authentication** — Secure login with token-based auth
- 👥 **Role-Based Access** — Separate Student and Admin dashboards
- 📝 **Exam Creation** — MCQ + Descriptive questions with custom marks
- ⏱️ **Real-time Timer** — Countdown with auto-submit on expiry
- 🚨 **Proctoring System** — Tab-switch detection, 3 warnings → auto-submit
- ✅ **MCQ Auto-Grading** — Instant score calculation on submission
- 📊 **Manual Evaluation** — Admin reviews descriptive answers
- 🏆 **Result Analytics** — Grade (A+ to F), score breakdown, answer review
- 👤 **Profile Management** — Student and Admin profile update
- 📱 **Responsive Design** — Works on desktop and tablet

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Deployment | Vercel + Render + MongoDB Atlas |

---

## 🚀 Live Demo

🌐 **Frontend:** https://online-exam-portal-seven-rho.vercel.app

🔗 **Backend API:** https://exam-portal-n0i6.onrender.com

---

## 📁 Project Structure

```
exam-portal/
├── frontend/                  # React.js Application
│   ├── src/
│   │   ├── api/axios.js       # API configuration
│   │   ├── context/           # Auth context (global state)
│   │   ├── components/        # Navbar, Timer, Loader
│   │   └── pages/             # All page components
│   └── package.json
│
└── backend/                   # Node.js + Express Server
    ├── config/db.js            # MongoDB connection
    ├── controllers/            # Business logic
    ├── middleware/             # JWT auth middleware
    ├── models/                 # Mongoose schemas
    ├── routes/                 # API routes
    └── server.js               # Entry point
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone the repo
```bash
git clone https://github.com/AmitBaghel28/exam-portal.git
cd exam-portal
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
```

```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open Browser
```
http://localhost:5173
```

---

## 🔗 API Endpoints

### Auth Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get profile |
| PUT | `/api/auth/profile` | Update profile |

### Exam Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/exams` | Get all exams |
| POST | `/api/exams` | Create exam (Admin) |
| PUT | `/api/exams/:id` | Update exam (Admin) |
| DELETE | `/api/exams/:id` | Delete exam (Admin) |

### Response Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/responses/submit` | Submit exam |
| GET | `/api/responses/my` | My results |
| GET | `/api/responses/all` | All responses (Admin) |
| PUT | `/api/responses/:id/evaluate` | Evaluate (Admin) |

---

## 👨‍💻 Developer

**Amit Kumar Baghel**

[

![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)

](https://linkedin.com/in/amit-baghel-5b7b33270)
[

![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)

](https://github.com/AmitBaghel28)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
