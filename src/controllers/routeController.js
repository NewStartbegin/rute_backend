const pool = require('../config/database');
const { RouteModel, StopModel } = require('../models');

/**
 * SEARCH ROUTES (FIXED)
 */
exports.searchRoutes = async (req, res) => {
  try {
    const { originStopId, destinationStopId } = req.body;

    if (!originStopId || !destinationStopId) {
      return res.status(400).json({
        success: false,
        message: 'Origin Stop ID dan Destination Stop ID diperlukan'
      });
    }

    const routes = await RouteModel.searchRoutes(originStopId, destinationStopId);

    const filteredRoutes = routes.filter(route => {
      const type = route.transport_type_id;

      // BUS
      if (type === 1) return true;

      // BRT / MICRO
      if (type === 2) return true;

      // KERETA (WAJIB STASIUN)
      if (type === 3) {
        const origin = (route.origin_name || '').toLowerCase();
        const destination = (route.destination_name || '').toLowerCase();

        const isOriginStation =
          origin.includes('stasiun') || origin.includes('station');

        const isDestinationStation =
          destination.includes('stasiun') || destination.includes('station');

        return isOriginStation && isDestinationStation;
      }

      return false;
    });

    return res.json({
      success: true,
      data: filteredRoutes,
      count: filteredRoutes.length
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET ROUTE DETAIL
 */
exports.getRouteDetail = async (req, res) => {
  try {
    const { routeId } = req.params;

    const route = await RouteModel.getRouteById(routeId);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route tidak ditemukan'
      });
    }

    return res.json({
      success: true,
      data: route
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET ALL ROUTES (FIXED FILTER CONSISTENT)
 */
exports.getAllRoutes = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit ?? 50);
    const offset = parseInt(req.query.offset ?? 0);

    const routes = await RouteModel.getAllRoutes(limit, offset);

    const filteredRoutes = routes.filter(route => {
      const type = route.transport_type_id;

      if (type === 1) return true;
      if (type === 2) return true;

      if (type === 3) {
        const origin = (route.origin_name || '').toLowerCase();
        const destination = (route.destination_name || '').toLowerCase();

        return (
          origin.includes('stasiun') &&
          destination.includes('stasiun')
        );
      }

      return false;
    });

    return res.json({
      success: true,
      data: filteredRoutes,
      count: filteredRoutes.length
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET ALL STOPS
 */
exports.getAllStops = async (req, res) => {
  try {
    const stops = await StopModel.getAllStops();

    return res.json({
      success: true,
      data: stops,
      count: stops.length
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * CREATE ROUTE (ADMIN)
 */
exports.createRoute = async (req, res) => {
  try {
    const {
      name,
      code,
      origin_stop_id,
      destination_stop_id,
      transport_type_id,
      distance,
      estimated_duration
    } = req.body;

    if (!name || !code || !origin_stop_id || !destination_stop_id || !transport_type_id) {
      return res.status(400).json({
        success: false,
        message: 'Semua field wajib diisi'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO routes 
      (name, code, origin_stop_id, destination_stop_id, transport_type_id, distance, estimated_duration)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, code, origin_stop_id, destination_stop_id, transport_type_id, distance, estimated_duration]
    );

    return res.status(201).json({
      success: true,
      message: 'Rute berhasil dibuat',
      data: { id: result.insertId }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * UPDATE ROUTE (ADMIN)
 */
exports.updateRoute = async (req, res) => {
  try {
    const { routeId } = req.params;
    const {
      name,
      code,
      origin_stop_id,
      destination_stop_id,
      transport_type_id,
      distance,
      estimated_duration,
      is_active
    } = req.body;

    const updateFields = [];
    const values = [];

    if (name) {
      updateFields.push('name = ?');
      values.push(name);
    }
    if (code) {
      updateFields.push('code = ?');
      values.push(code);
    }
    if (origin_stop_id) {
      updateFields.push('origin_stop_id = ?');
      values.push(origin_stop_id);
    }
    if (destination_stop_id) {
      updateFields.push('destination_stop_id = ?');
      values.push(destination_stop_id);
    }
    if (transport_type_id) {
      updateFields.push('transport_type_id = ?');
      values.push(transport_type_id);
    }
    if (distance) {
      updateFields.push('distance = ?');
      values.push(distance);
    }
    if (estimated_duration) {
      updateFields.push('estimated_duration = ?');
      values.push(estimated_duration);
    }
    if (is_active !== undefined) {
      updateFields.push('is_active = ?');
      values.push(is_active);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data untuk diupdate'
      });
    }

    values.push(routeId);

    const [result] = await pool.query(
      `UPDATE routes SET ${updateFields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rute tidak ditemukan'
      });
    }

    return res.json({
      success: true,
      message: 'Rute berhasil diupdate'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * DELETE ROUTE (ADMIN)
 */
exports.deleteRoute = async (req, res) => {
  try {
    const { routeId } = req.params;

    const [result] = await pool.query(
      'DELETE FROM routes WHERE id = ?',
      [routeId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rute tidak ditemukan'
      });
    }

    return res.json({
      success: true,
      message: 'Rute berhasil dihapus'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};