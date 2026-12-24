import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { pool } from './db.js';
import { saveFile, getReadTarget, deleteFile } from './storage.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

const uploadFields = upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'file', maxCount: 1 },
]);

const app = express();
app.use(cors());
app.use(express.json());
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

function buildSamplePdf(title, author) {
  const safeTitle = String(title || 'Tai lieu thu vien so').replace(/[^\x20-\x7E]/g, '?');
  const safeAuthor = String(author || 'Thu vien So').replace(/[^\x20-\x7E]/g, '?');
  const streamContent = `BT\n/F1 18 Tf\n50 750 Td\n(${safeTitle}) Tj\n/F1 12 Tf\n0 -28 Td\n(Tac gia: ${safeAuthor}) Tj\n0 -32 Td\n(Ban xem truoc cua tai lieu mau trong Thu Vien So Truc Tuyen.) Tj\n0 -22 Td\n(Vao muc Dang nhap o cuoi menu ben trai de tai len file PDF that.) Tj\nET`;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

// ==================== 1. ĐĂNG NHẬP QUẢN TRỊ ====================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email = '', password = '' } = req.body;
    const { rows } = await pool.query(
      'SELECT id, full_name, email, role, status, password_hash FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email.trim()]
    );

    if (!rows.length || rows[0].password_hash !== password) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
    }

    const user = rows[0];
    if (user.status === 'locked') {
      return res.status(403).json({ error: 'Tài khoản này đang bị khóa.' });
    }
    if (user.role === 'reader') {
      return res.status(403).json({ error: 'Tài khoản độc giả không có quyền truy cập trang quản trị.' });
    }

    res.json({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== 2. DANH MỤC ====================
app.get('/api/categories', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== 3. SÁCH & TÀI LIỆU ====================
app.get('/api/documents', async (req, res) => {
  try {
    const { q = '', category_id = '' } = req.query;
    const conditions = [];
    const params = [];

    if (q.trim()) {
      params.push(`%${q.trim()}%`);
      conditions.push(
        `(unaccent(d.title) ILIKE unaccent($${params.length}) OR unaccent(d.author_name) ILIKE unaccent($${params.length}) OR unaccent(COALESCE(d.abstract, '')) ILIKE unaccent($${params.length}))`
      );
    }

    if (category_id && category_id !== 'all') {
      params.push(Number(category_id));
      conditions.push(`d.category_id = $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT d.*, c.name AS category_name
       FROM documents d
       LEFT JOIN categories c ON d.category_id = c.id
       ${whereClause}
       ORDER BY d.view_count DESC, d.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Đọc file PDF
app.get('/api/documents/:id/file', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT title, author_name, file_key, file_name FROM documents WHERE id = $1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });

    res.type('application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(rows[0].file_name)}"`);

    if (rows[0].file_key === 'demo') {
      return res.send(buildSamplePdf(rows[0].title, rows[0].author_name));
    }

    const target = await getReadTarget(rows[0].file_key);
    if (target.type === 'file') return res.sendFile(target.path);
    if (target.type === 'url') return res.redirect(target.url);
  } catch (err) {
    res.status(404).json({ error: 'Không mở được tệp PDF' });
  }
});

// Xem ảnh bìa sách
app.get('/api/documents/:id/cover', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT cover_key FROM documents WHERE id = $1', [req.params.id]);
    if (!rows.length || !rows[0].cover_key) return res.status(404).end();

    const target = await getReadTarget(rows[0].cover_key);
    if (target.type === 'file') return res.sendFile(target.path);
    if (target.type === 'url') return res.redirect(target.url);
  } catch (err) {
    res.status(404).end();
  }
});

// Tăng lượt xem
app.post('/api/documents/:id/view', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'UPDATE documents SET view_count = view_count + 1 WHERE id = $1 RETURNING view_count',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Đăng sách mới
app.post('/api/documents', uploadFields, async (req, res) => {
  let savedFileKey = null;
  let savedCoverKey = null;
  try {
    const { title, author_name, abstract, published_year, category_id } = req.body;
    const pdfFile = req.files?.file?.[0];
    const coverFile = req.files?.cover?.[0];

    if (!title || !author_name || !pdfFile) {
      return res.status(400).json({ error: 'Vui lòng nhập tên sách, tác giả và chọn file PDF.' });
    }
    if (pdfFile.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Tệp tài liệu phải có định dạng PDF.' });
    }

    const savedPdf = await saveFile({
      buffer: pdfFile.buffer,
      originalName: pdfFile.originalname,
      folder: 'docs',
    });
    savedFileKey = savedPdf.key;

    if (coverFile) {
      const savedCover = await saveFile({
        buffer: coverFile.buffer,
        originalName: coverFile.originalname,
        folder: 'covers',
      });
      savedCoverKey = savedCover.key;
    }

    const { rows } = await pool.query(
      `INSERT INTO documents (title, author_name, abstract, published_year, category_id, cover_key, file_name, file_key, file_size)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        title.trim(),
        author_name.trim(),
        abstract?.trim() || null,
        published_year ? Number(published_year) : null,
        category_id ? Number(category_id) : null,
        savedCoverKey,
        pdfFile.originalname,
        savedPdf.key,
        savedPdf.size,
      ]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    if (savedFileKey) await deleteFile(savedFileKey).catch(() => {});
    if (savedCoverKey) await deleteFile(savedCoverKey).catch(() => {});
    res.status(500).json({ error: err.message });
  }
});

// Cập nhật sách
app.put('/api/documents/:id', uploadFields, async (req, res) => {
  let newFileKey = null;
  let newCoverKey = null;
  try {
    const { id } = req.params;
    const existingRes = await pool.query('SELECT * FROM documents WHERE id = $1', [id]);
    if (!existingRes.rows.length) {
      return res.status(404).json({ error: 'Không tìm thấy sách cần cập nhật.' });
    }
    const oldDoc = existingRes.rows[0];

    const { title, author_name, abstract, published_year, category_id } = req.body;
    const pdfFile = req.files?.file?.[0];
    const coverFile = req.files?.cover?.[0];

    let finalFileKey = oldDoc.file_key;
    let finalFileName = oldDoc.file_name;
    let finalFileSize = oldDoc.file_size;
    let finalCoverKey = oldDoc.cover_key;

    if (pdfFile) {
      if (pdfFile.mimetype !== 'application/pdf') {
        return res.status(400).json({ error: 'Tệp tài liệu phải có định dạng PDF.' });
      }
      const savedPdf = await saveFile({
        buffer: pdfFile.buffer,
        originalName: pdfFile.originalname,
        folder: 'docs',
      });
      newFileKey = savedPdf.key;
      finalFileKey = savedPdf.key;
      finalFileName = pdfFile.originalname;
      finalFileSize = savedPdf.size;
    }

    if (coverFile) {
      const savedCover = await saveFile({
        buffer: coverFile.buffer,
        originalName: coverFile.originalname,
        folder: 'covers',
      });
      newCoverKey = savedCover.key;
      finalCoverKey = savedCover.key;
    }

    const { rows } = await pool.query(
      `UPDATE documents
       SET title = $1,
           author_name = $2,
           abstract = $3,
           published_year = $4,
           category_id = $5,
           cover_key = $6,
           file_name = $7,
           file_key = $8,
           file_size = $9
       WHERE id = $10
       RETURNING *`,
      [
        (title || oldDoc.title).trim(),
        (author_name || oldDoc.author_name).trim(),
        abstract !== undefined ? abstract.trim() || null : oldDoc.abstract,
        published_year ? Number(published_year) : oldDoc.published_year,
        category_id ? Number(category_id) : null,
        finalCoverKey,
        finalFileName,
        finalFileKey,
        finalFileSize,
        id,
      ]
    );

    if (newFileKey && oldDoc.file_key && oldDoc.file_key !== 'demo') {
      await deleteFile(oldDoc.file_key).catch(() => {});
    }
    if (newCoverKey && oldDoc.cover_key) {
      await deleteFile(oldDoc.cover_key).catch(() => {});
    }

    res.json(rows[0]);
  } catch (err) {
    if (newFileKey) await deleteFile(newFileKey).catch(() => {});
    if (newCoverKey) await deleteFile(newCoverKey).catch(() => {});
    res.status(500).json({ error: err.message });
  }
});

// Xóa sách
app.delete('/api/documents/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM documents WHERE id = $1 RETURNING file_key, cover_key',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy sách' });
    if (rows[0].file_key && rows[0].file_key !== 'demo') {
      await deleteFile(rows[0].file_key).catch(() => {});
    }
    if (rows[0].cover_key) {
      await deleteFile(rows[0].cover_key).catch(() => {});
    }
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== 4. QUẢN LÝ NGƯỜI DÙNG ====================
app.get('/api/users', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, full_name, email, role, status, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { full_name, email, password = '123456', role = 'reader' } = req.body;
    if (!full_name || !email) {
      return res.status(400).json({ error: 'Vui lòng nhập họ tên và email.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, 'active')
       RETURNING id, full_name, email, role, status, created_at`,
      [full_name.trim(), email.trim(), password, role]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Email này đã tồn tại.' });
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/users/:id', async (req, res) => {
  try {
    const { role, status } = req.body;
    const { rows } = await pool.query(
      `UPDATE users
       SET role = COALESCE($1, role),
           status = COALESCE($2, status)
       WHERE id = $3
       RETURNING id, full_name, email, role, status, created_at`,
      [role || null, status || null, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message || 'Yêu cầu không hợp lệ' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend chạy tại http://localhost:${PORT}`));
