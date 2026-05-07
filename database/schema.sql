-- ============================================
-- RUTEIN - Database Schema
-- Sistem Transportasi Kota
-- ============================================

CREATE DATABASE IF NOT EXISTS rutein;
USE rutein;

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('user', 'admin') DEFAULT 'user',
    profile_picture VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. TRANSPORT TYPES TABLE
-- ============================================
CREATE TABLE transport_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. STOPS/STATIONS TABLE
-- ============================================
CREATE TABLE stops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_city (city),
    INDEX idx_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. ROUTES TABLE
-- ============================================
CREATE TABLE routes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    origin_stop_id INT NOT NULL,
    destination_stop_id INT NOT NULL,
    transport_type_id INT NOT NULL,
    distance DECIMAL(10, 2),
    estimated_duration INT COMMENT 'in minutes',
    map_image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (origin_stop_id) REFERENCES stops(id),
    FOREIGN KEY (destination_stop_id) REFERENCES stops(id),
    FOREIGN KEY (transport_type_id) REFERENCES transport_types(id),
    INDEX idx_origin (origin_stop_id),
    INDEX idx_destination (destination_stop_id),
    INDEX idx_code (code),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. ROUTE SCHEDULES TABLE
-- ============================================
CREATE TABLE route_schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    route_id INT NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    capacity INT DEFAULT 50,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id),
    INDEX idx_route (route_id),
    INDEX idx_departure (departure_time),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 6. BOOKMARKS TABLE (Favorite Routes)
-- ============================================
CREATE TABLE bookmarks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    route_id INT NOT NULL,
    notes VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (route_id) REFERENCES routes(id),
    UNIQUE KEY unique_user_route (user_id, route_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 7. INCIDENT REPORTS TABLE (Upload)
-- ============================================
CREATE TABLE incident_reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    route_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    incident_type ENUM('delay', 'accident', 'breakdown', 'traffic', 'other') NOT NULL,
    file_url VARCHAR(500),
    file_name VARCHAR(255),
    file_size INT,
    status ENUM('new', 'in_progress', 'resolved', 'rejected') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (route_id) REFERENCES routes(id),
    INDEX idx_route (route_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 8. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM('schedule_change', 'delay', 'maintenance', 'announcement', 'other') NOT NULL,
    route_id INT,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(id),
    FOREIGN KEY (route_id) REFERENCES routes(id),
    INDEX idx_published (is_published),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 9. SEARCH HISTORY TABLE (Analytics)
-- ============================================
CREATE TABLE search_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    origin_stop_id INT NOT NULL,
    destination_stop_id INT NOT NULL,
    search_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (origin_stop_id) REFERENCES stops(id),
    FOREIGN KEY (destination_stop_id) REFERENCES stops(id),
    INDEX idx_user (user_id),
    INDEX idx_date (search_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED DATA
-- ============================================

-- Insert Sample Users (Passwords: password123 - bcrypt hashed)
INSERT INTO users (name, email, password, phone, role) VALUES
('Admin Rutein', 'admin@rutein.com', '$2a$10$nOUIs5kJ7naTuTFkByPwCOYt5oSwYxInstD72.QQqrnQg/Ioi2qGi', '081234567890', 'admin'),
('John Doe', 'john@example.com', '$2a$10$nOUIs5kJ7naTuTFkByPwCOYt5oSwYxInstD72.QQqrnQg/Ioi2qGi', '081234567891', 'user'),
('Jane Smith', 'jane@example.com', '$2a$10$nOUIs5kJ7naTuTFkByPwCOYt5oSwYxInstD72.QQqrnQg/Ioi2qGi', '081234567892', 'user');

-- Insert Transport Types
INSERT INTO transport_types (name, description) VALUES
('Bus', 'Bus umum untuk transportasi massal'),
('Microbus', 'Microbus dengan kapasitas menengah'),
('Kereta', 'Kereta api untuk jarak jauh'),
('BRT', 'Bus Rapid Transit dengan jalur khusus');

-- Insert Sample Stops
INSERT INTO stops (name, city, latitude, longitude, address) VALUES
('Terminal Pusat Jakarta', 'Jakarta', -6.1751, 106.8249, 'Jl. Merdeka No. 1, Jakarta Pusat'),
('Halte Sudirman', 'Jakarta', -6.2087, 106.8065, 'Jl. Jend. Sudirman, Jakarta Pusat'),
('Stasiun Jakarta Kota', 'Jakarta', -6.1067, 106.8279, 'Jl. Syahrir No. 1, Jakarta Utara'),
('Terminal Bekasi', 'Bekasi', -6.2349, 107.0050, 'Jl. Pejuang No. 1, Bekasi'),
('Halte Blok M', 'Jakarta', -6.2832, 106.7948, 'Jl. Melawai, Jakarta Selatan'),
('Terminal Bogor', 'Bogor', -6.5971, 106.7887, 'Jl. Tol Jagorawi, Bogor');

-- Insert Sample Routes
INSERT INTO routes (name, code, origin_stop_id, destination_stop_id, transport_type_id, distance, estimated_duration, is_active) VALUES
('Jakarta - Bekasi Express', 'JB-EX-01', 1, 4, 1, 50.5, 120, TRUE),
('Jakarta - Bogor Limited', 'JB-LIM-01', 1, 6, 2, 65.0, 150, TRUE),
('Sudirman - Kota Shuttle', 'SK-SHUT-01', 2, 3, 1, 15.5, 45, TRUE),
('Blok M - Terminal Pusat', 'BM-TP-01', 5, 1, 1, 12.0, 35, TRUE);

-- Insert Sample Schedules
INSERT INTO route_schedules (route_id, departure_time, arrival_time, price, capacity, day_of_week, is_active) VALUES
(1, '06:00:00', '07:30:00', 50000, 50, 'Monday', TRUE),
(1, '08:00:00', '09:30:00', 50000, 50, 'Monday', TRUE),
(1, '10:00:00', '11:30:00', 50000, 50, 'Monday', TRUE),
(1, '06:00:00', '07:30:00', 50000, 50, 'Wednesday', TRUE),
(2, '07:00:00', '09:30:00', 75000, 35, 'Tuesday', TRUE),
(2, '09:00:00', '11:30:00', 75000, 35, 'Thursday', TRUE),
(3, '09:00:00', '09:45:00', 20000, 50, 'Monday', TRUE),
(3, '14:00:00', '14:45:00', 20000, 50, 'Friday', TRUE),
(4, '07:30:00', '08:05:00', 15000, 50, 'Monday', TRUE),
(4, '17:30:00', '18:05:00', 15000, 50, 'Monday', TRUE);
