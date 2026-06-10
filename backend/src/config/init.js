import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

export async function initDatabase() {
  // 先连接不含数据库，创建数据库和表
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  })

  const dbName = process.env.DB_NAME || 'attendance_db'
  
  // 创建数据库
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await connection.query(`USE \`${dbName}\``)

  // 创建表
  const tables = [
    `CREATE TABLE IF NOT EXISTS teachers (
      id INT PRIMARY KEY AUTO_INCREMENT,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(50) NOT NULL,
      role ENUM('admin', 'monitor') DEFAULT 'monitor' COMMENT '角色：admin=管理员(教师), monitor=班委',
      custom_role_name VARCHAR(50) DEFAULT NULL COMMENT '自定义角色名称，如：班长、学习委员',
      permissions JSON DEFAULT NULL COMMENT '权限配置，如：{"attendance":true,"phoneDuty":true,"viewData":true}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    
    `CREATE TABLE IF NOT EXISTS classes (
      id INT PRIMARY KEY AUTO_INCREMENT,
      teacher_id INT NOT NULL,
      name VARCHAR(100) NOT NULL,
      description VARCHAR(255),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    
    `CREATE TABLE IF NOT EXISTS students (
      id INT PRIMARY KEY AUTO_INCREMENT,
      class_id INT NOT NULL,
      student_no VARCHAR(50),
      name VARCHAR(50) NOT NULL,
      sort_order INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    
    `CREATE TABLE IF NOT EXISTS attendance_sessions (
      id INT PRIMARY KEY AUTO_INCREMENT,
      class_id INT NOT NULL,
      teacher_id INT NOT NULL,
      title VARCHAR(100),
      mode ENUM('sequential','random','batch') NOT NULL,
      date DATE NOT NULL,
      total_count INT DEFAULT 0,
      present_count INT DEFAULT 0,
      status ENUM('active','finished') DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    
    `CREATE TABLE IF NOT EXISTS attendance_records (
      id INT PRIMARY KEY AUTO_INCREMENT,
      session_id INT NOT NULL,
      student_id INT NOT NULL,
      status ENUM('present','absent','late','leave') NOT NULL,
      note VARCHAR(255),
      recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES attendance_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      UNIQUE KEY unique_session_student (session_id, student_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS phone_duty (
      id INT PRIMARY KEY AUTO_INCREMENT,
      class_id INT NOT NULL,
      student_id INT NOT NULL,
      status ENUM('current','pending','completed','leave','skipped') DEFAULT 'pending' COMMENT 'current=当前值班,pending=等待中,completed=已完成,leave=请假,skipped=被跳过',
      queue_order INT NOT NULL DEFAULT 0 COMMENT '队列顺序',
      duty_date DATE NOT NULL,
      started_at DATETIME DEFAULT NULL COMMENT '开始值班时间',
      completed_at DATETIME DEFAULT NULL COMMENT '完成时间',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS schedules (
      id INT PRIMARY KEY AUTO_INCREMENT,
      class_id INT NOT NULL,
      day_of_week TINYINT NOT NULL COMMENT '星期几 1=周一 7=周日',
      time_slot VARCHAR(20) NOT NULL COMMENT '节次，如1-2节',
      course_name VARCHAR(100) NOT NULL COMMENT '课程/专业名称',
      location VARCHAR(100) COMMENT '上课地点',
      teacher_name VARCHAR(50) COMMENT '上课教师',
      start_time TIME COMMENT '上课开始时间',
      end_time TIME COMMENT '上课结束时间',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS teacher_classes (
      id INT PRIMARY KEY AUTO_INCREMENT,
      teacher_id INT NOT NULL,
      class_id INT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
      UNIQUE KEY unique_teacher_class (teacher_id, class_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS time_slots (
      id INT PRIMARY KEY AUTO_INCREMENT,
      class_id INT NOT NULL,
      name VARCHAR(30) NOT NULL COMMENT '节次名称，如第1节、1-2节',
      sort_order INT NOT NULL DEFAULT 0 COMMENT '排序',
      start_time TIME NOT NULL COMMENT '开始时间',
      end_time TIME NOT NULL COMMENT '结束时间',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
  ]

  for (const sql of tables) {
    await connection.query(sql)
  }

  // 检查是否需要添加 role 列（兼容旧数据库）
  try {
    const [columns] = await connection.query("SHOW COLUMNS FROM teachers LIKE 'role'")
    if (columns.length === 0) {
      await connection.query("ALTER TABLE teachers ADD COLUMN role ENUM('admin', 'monitor') DEFAULT 'monitor' COMMENT '角色：admin=管理员(教师), monitor=班委'")
      await connection.query("ALTER TABLE teachers ADD COLUMN custom_role_name VARCHAR(50) DEFAULT NULL COMMENT '自定义角色名称'")
    }
  } catch (e) {
    // 列可能已存在
  }

  // 检查是否需要添加 permissions 列（兼容旧数据库）
  try {
    const [columns] = await connection.query("SHOW COLUMNS FROM teachers LIKE 'permissions'")
    if (columns.length === 0) {
      await connection.query("ALTER TABLE teachers ADD COLUMN permissions JSON DEFAULT NULL COMMENT '权限配置，如：{\"attendance\":true,\"phoneDuty\":true,\"viewData\":true}'")
      console.log('📊 teachers 表已添加 permissions 字段')
    }
  } catch (e) {
    // 列可能已存在
  }

  // 为 attendance_sessions 添加新课表相关字段（兼容旧数据库）
  try {
    const [cols] = await connection.query("SHOW COLUMNS FROM attendance_sessions LIKE 'location'")
    if (cols.length === 0) {
      await connection.query("ALTER TABLE attendance_sessions ADD COLUMN location VARCHAR(100) COMMENT '上课地点' AFTER mode")
      await connection.query("ALTER TABLE attendance_sessions ADD COLUMN subject VARCHAR(100) COMMENT '课程/专业名称' AFTER location")
      await connection.query("ALTER TABLE attendance_sessions ADD COLUMN course_time VARCHAR(50) COMMENT '上课时间，如5月27日（1-2节）' AFTER subject")
      await connection.query("ALTER TABLE attendance_sessions ADD COLUMN teacher_name VARCHAR(50) COMMENT '上课教师' AFTER course_time")
      console.log('📊 attendance_sessions 表已添加课表字段')
    }
  } catch (e) {
    console.log('  字段可能已存在:', e.message)
  }

  await connection.end()
  console.log('📊 数据库表创建完成')
}
