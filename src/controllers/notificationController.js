const pool = require('../config/database');

const normalizeNotificationType = (type) => {
  if (!type) return 'announcement';

  const t = String(type).toLowerCase().trim();

  const map = {
    info: 'announcement',
    announcement: 'announcement',
    pengumuman: 'announcement',

    warning: 'warning',
    peringatan: 'warning',

    maintenance: 'maintenance',

    emergency: 'emergency',
    darurat: 'emergency',

    delay: 'delay',
    keterlambatan: 'delay',

    schedule_change: 'schedule_change',
    perubahan_jadwal: 'schedule_change',
  };

  return map[t] || 'announcement';
};

const parseBoolean = (val) => {
  return val === 'true' || val === true || val === '1' ? 1 : 0;
};

exports.updateNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const {
      title = '',
      message = '',
      notification_type = 'announcement',
      is_published = 0
    } = req.body;

    const type = normalizeNotificationType(notification_type);

    const [result] = await pool.query(
      `UPDATE notifications 
       SET title = ?, message = ?, notification_type = ?, is_published = ?
       WHERE id = ?`,
      [title, message, type, parseBoolean(is_published), notificationId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notifikasi tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Notifikasi berhasil diupdate'
    });

  } catch (error) {
    console.error('UPDATE NOTIFICATION ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const { route_id, is_published } = req.query;

    let query = 'SELECT * FROM notifications WHERE 1=1';
    const params = [];

    if (is_published !== undefined) {
      query += ' AND is_published = ?';
      params.push(parseBoolean(is_published));
    }

    if (route_id) {
      query += ' AND route_id = ?';
      params.push(route_id);
    }

    query += ' ORDER BY created_at DESC LIMIT 50';

    const [notifications] = await pool.query(query, params);

    const mapped = notifications.map(n => ({
      ...n,
      notification_type: normalizeNotificationType(n.notification_type)
    }));

    return res.json({
      success: true,
      data: mapped,
      count: mapped.length
    });

  } catch (error) {
    console.error('GET NOTIFICATIONS ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createNotification = async (req, res) => {
  try {
    const {
      title,
      message,
      notification_type,
      route_id,
      is_published,
      expires_at
    } = req.body;

    const admin_id = req.user.id;

    if (!title || !message || !notification_type) {
      return res.status(400).json({
        success: false,
        message: 'Title, message, dan notification_type diperlukan'
      });
    }

    const type = normalizeNotificationType(notification_type);

    const [result] = await pool.query(
      `INSERT INTO notifications 
      (admin_id, title, message, notification_type, route_id, is_published, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        admin_id,
        title,
        message,
        type,
        route_id || null,
        is_published ? 1 : 0,
        expires_at || null
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Notifikasi berhasil dibuat',
      data: {
        id: result.insertId
      }
    });

  } catch (error) {
    console.error('CREATE NOTIFICATION ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.publishNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const [result] = await pool.query(
      `UPDATE notifications 
       SET is_published = 1, published_at = NOW() 
       WHERE id = ?`,
      [notificationId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notifikasi tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Notifikasi berhasil dipublikasikan'
    });

  } catch (error) {
    console.error('PUBLISH NOTIFICATION ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const [result] = await pool.query(
      'DELETE FROM notifications WHERE id = ?',
      [notificationId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notifikasi tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Notifikasi berhasil dihapus'
    });

  } catch (error) {
    console.error('DELETE NOTIFICATION ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};