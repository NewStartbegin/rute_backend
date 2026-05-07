const pool = require('../config/database');

exports.getSchedules = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, r.name AS route_name, r.code AS route_code
      FROM route_schedules s
      LEFT JOIN routes r ON s.route_id = r.id
    `);

    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getScheduleById = async (req, res) => {
  try {
    const id = req.params.id;

    const [rows] = await pool.query(`
      SELECT s.*, r.name AS route_name, r.code AS route_code
      FROM route_schedules s
      LEFT JOIN routes r ON s.route_id = r.id
      WHERE s.id = ?
    `, [id]);

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Schedule tidak ditemukan'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
exports.createSchedule = async (req, res) => {
  try {
    const {
      route_id,
      day_of_week,
      departure_time,
      arrival_time
    } = req.body;

    console.log("BODY:", req.body);

    // ✅ VALIDASI BARU
    if (!route_id || !day_of_week || !departure_time || !arrival_time) {
      return res.status(400).json({
        success: false,
        message: 'Data tidak lengkap'
      });
    }

    await pool.query(`
      INSERT INTO route_schedules 
      (route_id, day_of_week, departure_time, arrival_time)
      VALUES (?, ?, ?, ?)
    `, [route_id, day_of_week, departure_time, arrival_time]);

    res.json({
      success: true,
      message: 'Jadwal berhasil ditambahkan'
    });

  } catch (error) {
    console.error("CREATE ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { day_of_week, departure_time, arrival_time } = req.body;

    await pool.query(`
      UPDATE route_schedules
      SET day_of_week = ?, departure_time = ?, arrival_time = ?
      WHERE id = ?
    `, [day_of_week, departure_time, arrival_time, id]);

    res.json({ success: true, message: 'Berhasil update jadwal' });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
exports.deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM route_schedules WHERE id = ?', [id]);

    res.json({ success: true, message: 'Berhasil hapus jadwal' });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};