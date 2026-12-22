CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) UNIQUE NOT NULL
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'reader' CHECK (role IN ('admin', 'editor', 'reader')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    author_name VARCHAR(255) NOT NULL,
    abstract TEXT,
    published_year SMALLINT,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    cover_key VARCHAR(255),
    file_name VARCHAR(255) NOT NULL,
    file_key VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL DEFAULT 0,
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_documents_views ON documents (view_count DESC, created_at DESC);
CREATE INDEX idx_documents_category ON documents (category_id);

-- 10 Danh mục giống demo Option A
INSERT INTO categories (name, slug) VALUES
('Sách Điện tử', 'sach-dien-tu'),
('Tài liệu Nghiên cứu', 'tai-lieu-nghien-cuu'),
('Giáo trình', 'giao-trinh'),
('Luận văn', 'luan-van'),
('Tạp chí & Báo chí', 'tap-chi-bao-chi'),
('Khoa học Công nghệ', 'khoa-hoc-cong-nghe'),
('Lịch sử & Văn hóa', 'lich-su-van-hoa'),
('Luật pháp', 'luat-phap'),
('Văn học & Nghệ thuật', 'van-hoc-nghe-thuat'),
('Ngoại ngữ', 'ngoai-ngu');

-- Tài khoản mẫu (Mật khẩu: 123456)
INSERT INTO users (full_name, email, password_hash, role, status) VALUES
('Quản trị viên Hệ thống', 'admin@library.local', '123456', 'admin', 'active'),
('Biên tập viên Thư viện', 'editor@library.local', '123456', 'editor', 'active'),
('Nguyễn Minh Anh', 'minhanh@student.edu.vn', '123456', 'reader', 'active');

-- 8 đầu sách mẫu xếp theo lượt xem giảm dần
INSERT INTO documents (title, author_name, abstract, published_year, category_id, file_name, file_key, file_size, view_count) VALUES
(
  'Đắc Nhân Tâm',
  'Dale Carnegie',
  'Nghệ thuật thu phục lòng người, giao tiếp ứng xử và xây dựng các mối quan hệ bền vững trong cuộc sống.',
  2023,
  (SELECT id FROM categories WHERE slug = 'lich-su-van-hoa'),
  'dac-nhan-tam.pdf',
  'demo',
  5033164,
  18400
),
(
  'Sapiens - Lược Sử Loài Người',
  'Yuval Noah Harari',
  'Hành trình tiến hóa của loài người từ thời kỳ đồ đá đến kỷ nguyên cách mạng khoa học và công nghệ hiện đại.',
  2024,
  (SELECT id FROM categories WHERE slug = 'tai-lieu-nghien-cuu'),
  'sapiens-luoc-su-loai-nguoi.pdf',
  'demo',
  6501171,
  15200
),
(
  'Nhà Giả Kim',
  'Paulo Coelho',
  'Hành trình theo đuổi vận mệnh và khám phá kho báu đích thực của chàng trai chăn cừu Santiago.',
  2022,
  (SELECT id FROM categories WHERE slug = 'van-hoc-nghe-thuat'),
  'nha-gia-kim.pdf',
  'demo',
  3250585,
  12900
),
(
  'Tuổi Trẻ Đáng Giá Bao Nhiêu',
  'Rosie Nguyễn',
  'Những chia sẻ thực tế về tự học, trải nghiệm và định hướng phát triển bản thân dành cho sinh viên.',
  2023,
  (SELECT id FROM categories WHERE slug = 'sach-dien-tu'),
  'tuoi-tre-dang-gia-bao-nhieu.pdf',
  'demo',
  4299161,
  11300
),
(
  'Kiến Trúc Hệ Thống',
  'TS. Trần Minh Khoa',
  'Nguyên lý thiết kế kiến trúc phần mềm phân tán, cơ sở dữ liệu chịu tải cao và tối ưu hiệu năng.',
  2025,
  (SELECT id FROM categories WHERE slug = 'khoa-hoc-cong-nghe'),
  'kien-truc-he-thong.pdf',
  'demo',
  3565158,
  9400
),
(
  'Mạng Máy Tính',
  'ThS. Nguyễn Hoàng Nam',
  'Giáo trình nền tảng về mô hình OSI, bộ giao thức TCP/IP, định tuyến và an toàn hạ tầng mạng.',
  2024,
  (SELECT id FROM categories WHERE slug = 'giao-trinh'),
  'mang-may-tinh.pdf',
  'demo',
  3355443,
  8200
),
(
  'Kinh Tế Số & Đổi Mới',
  'TS. Phạm Thu Thảo',
  'Phân tích mô hình kinh doanh trên nền tảng số, dữ liệu lớn và chuyển đổi số trong doanh nghiệp.',
  2025,
  (SELECT id FROM categories WHERE slug = 'tai-lieu-nghien-cuu'),
  'kinh-te-so-doi-moi.pdf',
  'demo',
  3250585,
  6800
),
(
  'Tiếng Anh Cho IT',
  'Đặng Quốc Bảo',
  'Từ vựng chuyên ngành công nghệ thông tin, kỹ năng đọc hiểu tài liệu kỹ thuật và giao tiếp dự án.',
  2024,
  (SELECT id FROM categories WHERE slug = 'ngoai-ngu'),
  'tieng-anh-cho-it.pdf',
  'demo',
  3250585,
  5100
);
