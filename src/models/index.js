const pool = require('../config/database');

// Route Model
class RouteModel {
      static async searchRoutes(originStopId, destinationStopId) {
      try {
        const [rows] = await pool.query(`
          SELECT 
            r.id,
            r.name,
            r.code,
            r.origin_stop_id,
            r.destination_stop_id,
            r.transport_type_id,
            r.distance,
            r.estimated_duration,
            r.price,
            r.capacity,
            o.name as origin_name,
            d.name as destination_name,
            t.name as transport_type
          FROM routes r
          JOIN stops o ON r.origin_stop_id = o.id
          JOIN stops d ON r.destination_stop_id = d.id
          JOIN transport_types t ON r.transport_type_id = t.id
          WHERE r.is_active = TRUE
          AND r.origin_stop_id = ?
          AND r.destination_stop_id = ?
        `, [originStopId, destinationStopId]);

        return rows;
      } catch (error) {
        throw new Error(`Error searching routes: ${error.message}`);
      }
    }

  static async getRouteById(routeId) {
    try {
      const [rows] = await pool.query(
        `SELECT r.*, o.name as origin_name, d.name as destination_name, t.name as transport_type
         FROM routes r
         JOIN stops o ON r.origin_stop_id = o.id
         JOIN stops d ON r.destination_stop_id = d.id
         JOIN transport_types t ON r.transport_type_id = t.id
         WHERE r.id = ?`,
        [routeId]
      );
      return rows[0];
    } catch (error) {
      throw new Error(`Error getting route: ${error.message}`);
    }
  }

  static async getAllRoutes(limit = 50, offset = 0) {
    try {
      const safeLimit = parseInt(limit) || 50;
      const safeOffset = parseInt(offset) || 0;

      const [rows] = await pool.query(
        `SELECT r.*, o.name as origin_name, d.name as destination_name, t.name as transport_type
        FROM routes r
        JOIN stops o ON r.origin_stop_id = o.id
        JOIN stops d ON r.destination_stop_id = d.id
        JOIN transport_types t ON r.transport_type_id = t.id
        WHERE r.is_active = TRUE
        LIMIT ${safeLimit} OFFSET ${safeOffset}`
      );

      return rows;
    } catch (error) {
      console.error('MODEL ERROR getAllRoutes:', error); // 🔥 penting
      throw new Error(`Error getting routes: ${error.message}`);
    }
  }}


// Stop Model
class StopModel {
  static async getAllStops() {
    try {
      const [rows] = await pool.query('SELECT * FROM stops ORDER BY city, name');
      return rows;
    } catch (error) {
      throw new Error(`Error getting stops: ${error.message}`);
    }
  }

  static async getStopById(stopId) {
    try {
      const [rows] = await pool.query('SELECT * FROM stops WHERE id = ?', [stopId]);
      return rows[0];
    } catch (error) {
      throw new Error(`Error getting stop: ${error.message}`);
    }
  }
}

// User Model
class UserModel {
  static async getUserById(userId) {
    try {
      const [rows] = await pool.query('SELECT id, name, email, phone, role FROM users WHERE id = ?', [userId]);
      return rows[0];
    } catch (error) {
      throw new Error(`Error getting user: ${error.message}`);
    }
  }

  static async getUserByEmail(email) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      return rows[0];
    } catch (error) {
      throw new Error(`Error getting user: ${error.message}`);
    }
  }
}

module.exports = {
  RouteModel,
  StopModel,
  UserModel
};
