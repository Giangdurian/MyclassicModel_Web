# ClassicModels Analytics Dashboard

Ứng dụng web phân tích dữ liệu cho cơ sở dữ liệu **ClassicModels** — một hệ thống quản lý bán hàng mô hình xe cổ điển. Cung cấp các chức năng tìm kiếm, thống kê, phân tích pivot, và chatbot AI hỗ trợ truy vấn bằng ngôn ngữ tự nhiên.

## 📋 Mục lục

- [Tổng quan](#tổng-quan)
- [Kiến trúc hệ thống](#kiến-trúc-hệ-thống)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Hướng dẫn cài đặt](#hướng-dẫn-cài-đặt)
- [Chức năng chính](#chức-năng-chính)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [API Endpoints](#api-endpoints)

## Tổng quan

Dự án xây dựng một ứng dụng full-stack containerized với Docker, bao gồm:

- **Dashboard** tổng quan KPIs + biểu đồ doanh thu
- **Tìm kiếm** khách hàng, đơn hàng, sản phẩm với bộ lọc nâng cao
- **Thống kê** doanh thu, đơn hàng qua các biểu đồ tương tác
- **Pivot Table** phân tích dữ liệu đa chiều (kéo thả)
- **AI Chatbot** hỏi đáp bằng tiếng Việt, tự động sinh truy vấn SQL (Google Gemini)

## Kiến trúc hệ thống

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
│  Browser  │────▶│   Frontend   │────▶│   Backend    │────▶│  MySQL   │
│           │     │ Nginx + React│     │   FastAPI    │     │   8.0    │
│           │     │  Port 5173   │     │  Port 8000   │     │ Port 3307│
└──────────┘     └──────────────┘     └──────┬───────┘     └──────────┘
                                             │
                                      ┌──────▼───────┐
                                      │ Google Gemini│
                                      │   API        │
                                      └──────────────┘
```

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|-----------|-----------|
| **Frontend** | React 18, Vite, Ant Design, Recharts, react-pivottable |
| **Backend** | Python, FastAPI, SQLAlchemy (async), Pydantic |
| **Database** | MySQL 8.0 + ClassicModels sample database |
| **AI** | Google Gemini API (Text-to-SQL) |
| **DevOps** | Docker, Docker Compose, Nginx |
| **API Style** | RESTful JSON |

## Yêu cầu hệ thống

- **Docker** >= 20.10
- **Docker Compose** >= 2.0
- **Git** (để clone project)
- **Gemini API Key** (tùy chọn, cho chức năng chatbot AI)

## Hướng dẫn cài đặt

### 1. Clone repository

```bash
git clone https://github.com/<your-username>/classicmodels-analytics.git
cd classicmodels-analytics
```

### 2. Tạo file cấu hình `.env`

```bash
cp .env.example .env
```

Chỉnh sửa file `.env`:

```env
# Mật khẩu MySQL
MYSQL_ROOT_PASSWORD=root123

# Google Gemini API Key (lấy tại https://aistudio.google.com/apikey)
GEMINI_API_KEY=your_api_key_here
```

> **Lưu ý:** Nếu không có Gemini API Key, ứng dụng vẫn chạy bình thường, chỉ chức năng chatbot AI sẽ không khả dụng.

### 3. Khởi chạy ứng dụng

```bash
docker compose up -d --build
```

Quá trình khởi tạo lần đầu sẽ:
- Tải Docker images (MySQL, Python, Node.js, Nginx)
- Build frontend và backend
- Import dữ liệu ClassicModels vào MySQL (tự động)

### 4. Truy cập ứng dụng

| Dịch vụ | URL |
|---------|-----|
| **Ứng dụng chính** | http://localhost:5173 |
| **API Backend** | http://localhost:8000/docs |
| **Adminer (quản lý DB)** | http://localhost:8080 |

### 5. Dừng ứng dụng

```bash
docker compose down
```

Dừng và xóa toàn bộ dữ liệu:

```bash
docker compose down -v
```

## Chức năng chính

### 1. Dashboard
- 4 KPI cards: Total Revenue, Total Orders, Total Customers, Total Products
- Biểu đồ Revenue Trend (theo tháng)
- Biểu đồ Orders by Status (Pie chart)
- Top 10 Customers by Revenue (Bar chart)
- Revenue by Product Line (Pie chart)

### 2. Customers / Orders / Products
- Danh sách với phân trang
- Tìm kiếm theo tên, liên hệ, điện thoại
- Lọc theo quốc gia, trạng thái, dòng sản phẩm
- Sắp xếp theo các cột
- Trang chi tiết khách hàng với lịch sử đơn hàng + thanh toán

### 3. Statistics
- Biểu đồ doanh thu theo thời gian (Line chart)
- Top dòng sản phẩm, quốc gia, khách hàng
- Bộ lọc theo khoảng thời gian

### 4. Pivot Analysis
- Bảng trục xoay tương tác (drag-and-drop)
- Chọn phép tính: Sum, Count, Average, Min, Max...
- Chọn chiều phân tích: productLine, orderYear, country, customerName...
- Hỗ trợ nhiều kiểu hiển thị: Table, Heatmap, Exportable TSV

### 5. AI Chatbot
- Hỏi đáp bằng tiếng Việt/Anh
- Tự động sinh truy vấn SQL từ câu hỏi
- Hiển thị kết quả dạng bảng
- Chỉ thực hiện lệnh SELECT (read-only, an toàn)
- Ví dụ: *"Doanh thu của từng dòng sản phẩm theo năm?"*, *"Khách hàng nào mua nhiều nhất?"*

## Cấu trúc thư mục

```
Project/
├── backend/                    # FastAPI Backend
│   ├── app/
│   │   ├── config.py           # Cấu hình (env vars)
│   │   ├── database.py         # Kết nối MySQL (async)
│   │   ├── main.py             # Entry point FastAPI
│   │   ├── models/             # SQLAlchemy ORM models (8 bảng)
│   │   ├── routers/            # API routes
│   │   ├── schemas/            # Pydantic schemas
│   │   └── services/           # Business logic
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                   # React Frontend
│   ├── src/
│   │   ├── api/client.js       # Axios API client
│   │   ├── App.jsx             # Root component + Routes
│   │   ├── App.css             # Design system (dark mode)
│   │   ├── components/         # Reusable components
│   │   │   ├── Charts/         # Recharts wrappers
│   │   │   ├── Chatbot/        # AI Chat widget
│   │   │   ├── Layout/         # Sidebar + Header
│   │   │   └── Search/         # Search bar
│   │   └── pages/              # Route pages
│   │       ├── Dashboard.jsx
│   │       ├── Customers.jsx
│   │       ├── CustomerDetail.jsx
│   │       ├── Orders.jsx
│   │       ├── Products.jsx
│   │       ├── Statistics.jsx
│   │       └── PivotAnalysis.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.js
├── db/
│   └── init/
│       └── mysqlsampledatabase.sql  # Database seed (auto-import)
├── docker-compose.yml
├── .env.example                # Template biến môi trường
├── .gitignore
└── README.md
```

## API Endpoints

### Customers
| Method | Endpoint | Mô tả |
|--------|----------|--------|
| GET | `/api/customers` | Danh sách khách hàng (search, filter, pagination) |
| GET | `/api/customers/{id}` | Chi tiết khách hàng |

### Orders
| Method | Endpoint | Mô tả |
|--------|----------|--------|
| GET | `/api/orders` | Danh sách đơn hàng |
| GET | `/api/orders/{id}` | Chi tiết đơn hàng |

### Products
| Method | Endpoint | Mô tả |
|--------|----------|--------|
| GET | `/api/products` | Danh sách sản phẩm |

### Statistics
| Method | Endpoint | Mô tả |
|--------|----------|--------|
| GET | `/api/statistics/summary` | KPI tổng quan |
| GET | `/api/statistics/revenue-trend` | Doanh thu theo tháng |
| GET | `/api/statistics/top-customers` | Top khách hàng |
| GET | `/api/statistics/top-products` | Top sản phẩm |
| GET | `/api/statistics/orders-by-status` | Đơn hàng theo trạng thái |
| GET | `/api/statistics/revenue-by-country` | Doanh thu theo quốc gia |
| GET | `/api/statistics/revenue-by-productline` | Doanh thu theo dòng SP |
| GET | `/api/statistics/pivot-data` | Dữ liệu cho Pivot Table |

### Chatbot
| Method | Endpoint | Mô tả |
|--------|----------|--------|
| POST | `/api/chatbot/ask` | Hỏi đáp AI (body: `{"question": "..."}`) |

## Database Schema

Sử dụng **ClassicModels** sample database gồm 8 bảng:

- `customers` — Khách hàng
- `orders` — Đơn hàng
- `orderdetails` — Chi tiết đơn hàng
- `products` — Sản phẩm
- `productlines` — Dòng sản phẩm
- `employees` — Nhân viên
- `offices` — Văn phòng
- `payments` — Thanh toán

---

*Dự án môn Hệ quản trị cơ sở dữ liệu*
