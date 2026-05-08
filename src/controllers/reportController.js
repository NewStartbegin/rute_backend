const pool = require('../config/database');
const { uploadFileToS3 } = require('../utils/s3Helper');

exports.createReport = async (req, res) => {
  try {
    console.log("🔥 REPORT HIT");
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const { title, description, incident_type, route_id } = req.body;
    const user_id = req.user?.id || null;

    // VALIDASI BODY
    if (!title || !description || !incident_type || !route_id) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, incident_type, dan route_id diperlukan'
      });
    }

    // VALIDASI FILE (INI FIX UTAMA)
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File tidak terkirim dari frontend'
      });
    }

    let fileUrl = null;
    let fileName = null;
    let fileSize = req.file?.size || null;

    // UPLOAD KE S3
    try {
      const uploadResult = await uploadFileToS3(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      if (!uploadResult.success) {
        console.error("❌ S3 ERROR:", uploadResult.error);

        return res.status(500).json({
          success: false,
          message: 'Upload file ke S3 gagal',
          error: uploadResult.error
        });
      }

      fileUrl = uploadResult.url;
      fileName = uploadResult.fileName;

    } catch (err) {
      console.error("❌ S3 EXCEPTION:", err);

      return res.status(500).json({
        success: false,
        message: 'S3 error: ' + err.message
      });
    }

    // SIMPAN KE DATABASE
    const [result] = await pool.query(
      `INSERT INTO incident_reports 
      (user_id, route_id, title, description, incident_type, file_url, file_name, file_size, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      [user_id, route_id, title, description, incident_type, fileUrl, fileName, fileSize]
    );

    return res.status(201).json({
      success: true,
      message: 'Laporan berhasil dibuat',
      data: {
        id: result.insertId,
        title,
        description,
        incident_type,
        file_url: fileUrl,
        status: 'new'
      }
    });

  } catch (error) {
    console.error("❌ CONTROLLER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getReports = async (req, res) => {
  try {
    const { route_id, status } = req.query;
    let query = 'SELECT * FROM incident_reports WHERE 1=1';
    const params = [];

    if (route_id) {
      query += ' AND route_id = ?';
      params.push(route_id);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT 50';

    const [reports] = await pool.query(query, params);

    res.json({
      success: true,
      data: reports,
      count: reports.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getReportDetail = async (req, res) => {
  try {
    const { reportId } = req.params;

    const [reports] = await pool.query(
      'SELECT * FROM incident_reports WHERE id = ?',
      [reportId]
    );

    if (reports.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan'
      });
    }

    res.json({
      success: true,
      data: reports[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: Update Report Status
exports.updateReportStatus = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    if (!status || !['new', 'in_progress', 'resolved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status tidak valid'
      });
    }

    const [result] = await pool.query(
      'UPDATE incident_reports SET status = ? WHERE id = ?',
      [status, reportId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Status laporan berhasil diupdate'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: Approve Report
exports.approveReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    const [result] = await pool.query(
      'UPDATE incident_reports SET status = ? WHERE id = ?',
      ['resolved', reportId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Laporan berhasil disetujui'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: Reject Report
exports.rejectReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    const [result] = await pool.query(
      'UPDATE incident_reports SET status = ? WHERE id = ?',
      ['rejected', reportId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Laporan berhasil ditolak'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: Delete Report
exports.deleteReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    const [result] = await pool.query(
      'DELETE FROM incident_reports WHERE id = ?',
      [reportId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan'
      });
    }

    res.json({
      success: true,
      message: 'Laporan berhasil dihapus'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
