const pool = require('../config/database');

exports.addBookmark = async (req, res) => {
  try {
    const { route_id, notes } = req.body;
    const user_id = req.user.id;

    if (!route_id) {
      return res.status(400).json({
        success: false,
        message: 'Route ID diperlukan'
      });
    }

    // Check if already bookmarked
    const [existing] = await pool.query(
      'SELECT * FROM bookmarks WHERE user_id = ? AND route_id = ?',
      [user_id, route_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Rute ini sudah di-bookmark'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO bookmarks (user_id, route_id, notes) VALUES (?, ?, ?)',
      [user_id, route_id, notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'Rute berhasil di-bookmark',
      data: { id: result.insertId }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getBookmarks = async (req, res) => {
  try {
    const user_id = req.user.id;

    const [bookmarks] = await pool.query(`
      SELECT 
        b.id AS bookmark_id,
        b.notes,

        r.id AS route_id,
        r.name,
        r.code,
        r.origin_stop_id,
        r.destination_stop_id,
        r.transport_type_id,
        r.distance,
        r.estimated_duration,
        r.price,
        r.capacity,
        r.is_active,
        r.created_at,
        r.updated_at,

        o.name as origin_name,
        d.name as destination_name

      FROM bookmarks b
      JOIN routes r ON b.route_id = r.id
      JOIN stops o ON r.origin_stop_id = o.id
      JOIN stops d ON r.destination_stop_id = d.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [user_id]);

    res.json({
      success: true,
      data: bookmarks,
      count: bookmarks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.removeBookmark = async (req, res) => {
  try {
    const { bookmarkId } = req.params;
    const user_id = req.user?.id;

    // 🔥 Debug log (hapus kalau sudah aman)
    console.log("DELETE bookmarkId:", bookmarkId);
    console.log("USER ID:", user_id);

    if (!user_id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: user tidak terdeteksi'
      });
    }

    // 🔍 Cek apakah bookmark ada
    const [bookmark] = await pool.query(
      'SELECT * FROM bookmarks WHERE id = ?',
      [bookmarkId]
    );

    if (bookmark.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Bookmark tidak ditemukan di database'
      });
    }

    // 🔍 Cek apakah milik user
    if (bookmark[0].user_id !== user_id) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak punya akses untuk menghapus bookmark ini'
      });
    }

    // ✅ Hapus
    await pool.query(
      'DELETE FROM bookmarks WHERE id = ?',
      [bookmarkId]
    );

    return res.json({
      success: true,
      message: 'Bookmark berhasil dihapus'
    });

  } catch (error) {
    console.error("DELETE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Get all bookmarks from all users
exports.getAllBookmarks = async (req, res) => {
  try {
    const [bookmarks] = await pool.query(
      `SELECT b.id, b.user_id, b.notes, b.created_at,
              u.name as user_name, u.email as user_email,
              r.id as route_id, r.name as route_name, r.code,
              o.name as origin_name, d.name as destination_name
       FROM bookmarks b
       JOIN users u ON b.user_id = u.id
       JOIN routes r ON b.route_id = r.id
       JOIN stops o ON r.origin_stop_id = o.id
       JOIN stops d ON r.destination_stop_id = d.id
       ORDER BY b.created_at DESC
       LIMIT 200`
    );

    res.json({
      success: true,
      data: bookmarks,
      count: bookmarks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
