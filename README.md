# SmartExit – Digital Hostel Leave & Gate Verification System

A complete web-based hostel leave management and gate verification system for **PES Institute of Technology and Management, Shivamogga**.

![Project Status](https://img.shields.io/badge/status-active-success)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Requirements](#system-requirements)
- [Installation & Setup](#installation--setup)
- [Database Configuration](#database-configuration)
- [Running the Application](#running-the-application)
- [Default User Accounts](#default-user-accounts)
- [System Workflow](#system-workflow)
- [Project Structure](#project-structure)
- [Key Functionalities](#key-functionalities)
- [API Endpoints](#api-endpoints)
- [Troubleshooting](#troubleshooting)
- [Screenshots](#screenshots)

---

## 🎯 Overview

**SmartExit** is a comprehensive digital solution for managing hostel leave requests and gate security verification. The system streamlines the entire leave approval process from student application to security gate verification, with role-based dashboards for Admin, Students, Warden, HOD, and Security personnel.

**Institution:** PES Institute of Technology and Management, Shivamogga  
**Tagline:** *Safe Campus... Smart Management...*

---

## ✨ Features

### Core Features
- ✅ **Multi-Role Authentication System** (Admin, Student, Warden, HOD, Security)
- ✅ **Complete Leave Application Workflow**
- ✅ **Two-Level Approval System** (Warden → HOD)
- ✅ **QR Code Generation & Verification**
- ✅ **Digital Leave Slip with Student Photo**
- ✅ **Gate Exit & Return Management**
- ✅ **Real-time Notification System**
- ✅ **Parent/Guardian Notifications**
- ✅ **Student Photo Management**
- ✅ **Dashboard Analytics**
- ✅ **Responsive Design** (Mobile & Desktop)

### Admin Features
- User management (Create, Edit, Enable/Disable)
- Student management with photo upload
- Complete system oversight
- Real-time statistics dashboard

### Student Features
- Profile management with photo
- Leave application with date validation
- Leave status tracking
- Digital leave slip viewing with QR code
- Notification center

### Warden Features
- Review pending leave requests
- View student details and photos
- Approve or reject with remarks
- Leave history tracking

### HOD Features
- Review warden-approved requests
- Final approval authority
- QR code generation on approval
- Student information access

### Security Features
- QR code scanning and verification
- Student identity verification with photo
- Exit and return recording
- Gate activity logs
- Today's movement tracking

---

## 🛠️ Technology Stack

### Backend
- **Java 17**
- **Spring Boot 3.1.5**
  - Spring Web
  - Spring Data JPA
  - Spring Security
  - Spring Validation
- **Maven** (Build Tool)
- **MySQL** (Database)
- **ZXing** (QR Code Generation)
- **BCrypt** (Password Encryption)

### Frontend
- **HTML5**
- **CSS3**
- **JavaScript (Vanilla)**
- **Bootstrap 5**
- **Bootstrap Icons**

---

## 💻 System Requirements

### Required Software
1. **Java Development Kit (JDK) 17 or higher**
   - Download: https://www.oracle.com/java/technologies/downloads/
   - Verify: `java -version`

2. **Apache Maven 3.6+**
   - Download: https://maven.apache.org/download.cgi
   - Verify: `mvn -version`

3. **MySQL Server 8.0+**
   - Download: https://dev.mysql.com/downloads/mysql/
   - Verify: `mysql --version`

4. **Git** (optional, for version control)

### Development Tools (Recommended)
- **Visual Studio Code** with Java extensions
- **IntelliJ IDEA** or **Eclipse**
- **MySQL Workbench** (for database management)
- **Postman** (for API testing)

---

## 📦 Installation & Setup

### Step 1: Clone or Download the Project

```bash
# If using Git
git clone <repository-url>
cd SmartExit

# Or download and extract the ZIP file
```

### Step 2: Install MySQL

1. Install MySQL Server on your system
2. Start MySQL service:
   ```bash
   # Windows
   net start MySQL80
   
   # Linux/Mac
   sudo systemctl start mysql
   ```

3. Login to MySQL:
   ```bash
   mysql -u root -p
   ```

4. Create the database:
   ```sql
   CREATE DATABASE hostel_leave;
   EXIT;
   ```

---

## ⚙️ Database Configuration

### Configure Database Connection

Edit `src/main/resources/application.properties`:

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/hostel_leave?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

**Important:** Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL root password.

---

## 🚀 Running the Application

### Method 1: Using Maven (Command Line)

```bash
# Navigate to project directory
cd SmartExit

# Clean and build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

### Method 2: Using IDE

1. **Open Project**
   - Open the project in your IDE (IntelliJ IDEA, Eclipse, or VS Code)

2. **Import Maven Dependencies**
   - The IDE should automatically detect the `pom.xml` and import dependencies
   - If not, manually trigger Maven import/reload

3. **Run Application**
   - Right-click on `SmartExitApplication.java`
   - Select "Run" or "Debug"

### Application Access

Once started successfully, access the application at:

```
http://localhost:8080
```

You should see the **SmartExit Login Page** with the PES Girls' Hostel image.

---

## 👥 Default User Accounts

The system automatically creates test accounts on first run:

### Admin Account
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** System Administrator

### Warden Account
- **Username:** `warden`
- **Password:** `warden123`
- **Role:** Hostel Warden

### HOD Account
- **Username:** `hod`
- **Password:** `hod123`
- **Role:** Head of Department

### Security Account
- **Username:** `security`
- **Password:** `security123`
- **Role:** Security Guard

### Student Accounts

**Student 1:**
- **Username:** `student1`
- **Password:** `student123`
- **Name:** Priya Sharma
- **USN:** 1PE21CS001
- **Department:** Computer Science

**Student 2:**
- **Username:** `student2`
- **Password:** `student123`
- **Name:** Ananya Reddy
- **USN:** 1PE21EC002
- **Department:** Electronics

---

## 🔄 System Workflow

### Complete Leave Approval Process

```
1. STUDENT applies for leave
   ↓
2. WARDEN reviews request
   - Views student details and photo
   - Can approve or reject with remarks
   ↓
3. If WARDEN APPROVES → Forwarded to HOD
   If WARDEN REJECTS → Process ends (parent notified)
   ↓
4. HOD reviews warden-approved request
   - Views complete details
   - Can approve or reject with remarks
   ↓
5. If HOD APPROVES:
   - QR code generated automatically
   - Digital leave slip created
   - Parent/guardian notified
   - Student can download/print slip
   ↓
6. SECURITY verifies QR at gate
   - Scans QR code
   - Views student photo for verification
   - Records EXIT
   - Parent notified of exit
   ↓
7. Student returns to hostel
   - SECURITY scans same QR code
   - Records RETURN
   - Parent notified of return
   - Leave cycle completed
```

### Date Validation Rules

**Critical Rule:** Return date must be at least **one full day** after exit date.

**Examples:**
- ❌ Nov 27 → Nov 27 (Same day - NOT ALLOWED)
- ✅ Nov 27 → Nov 28 (Valid - 1 day difference)
- ✅ Nov 27 → Nov 30 (Valid - 3 days difference)

This validation is enforced at both frontend and backend levels.

---

## 📁 Project Structure

```
SmartExit/
├── pom.xml                                 # Maven configuration
├── README.md                               # This file
├── assets/
│   └── pes-girls-hostel.jpg               # PES hostel image
├── src/
│   └── main/
│       ├── java/com/smartexit/
│       │   ├── SmartExitApplication.java  # Main application class
│       │   ├── config/                     # Configuration classes
│       │   │   ├── SecurityConfig.java
│       │   │   └── FileStorageConfig.java
│       │   ├── controller/                 # REST API controllers
│       │   │   ├── AuthController.java
│       │   │   ├── AdminController.java
│       │   │   ├── StudentController.java
│       │   │   ├── WardenController.java
│       │   │   ├── HODController.java
│       │   │   └── SecurityController.java
│       │   ├── service/                    # Business logic
│       │   │   ├── AuthService.java
│       │   │   ├── UserService.java
│       │   │   ├── StudentService.java
│       │   │   ├── LeaveService.java
│       │   │   ├── GateService.java
│       │   │   ├── QRCodeService.java
│       │   │   └── NotificationService.java
│       │   ├── repository/                 # Data access layer
│       │   │   ├── UserRepository.java
│       │   │   ├── StudentRepository.java
│       │   │   ├── LeaveRequestRepository.java
│       │   │   ├── GateRecordRepository.java
│       │   │   └── NotificationRepository.java
│       │   ├── entity/                     # JPA entities
│       │   │   ├── User.java
│       │   │   ├── Student.java
│       │   │   ├── LeaveRequest.java
│       │   │   ├── GateRecord.java
│       │   │   └── Notification.java
│       │   ├── dto/                        # Data transfer objects
│       │   │   ├── LoginRequest.java
│       │   │   ├── LoginResponse.java
│       │   │   └── ApiResponse.java
│       │   └── security/                   # Security components
│       │       ├── CustomUserDetails.java
│       │       └── CustomUserDetailsService.java
│       └── resources/
│           ├── application.properties      # Application configuration
│           └── static/                     # Frontend files
│               ├── index.html              # Login page
│               ├── admin.html              # Admin dashboard
│               ├── student.html            # Student dashboard
│               ├── warden.html             # Warden dashboard
│               ├── hod.html                # HOD dashboard
│               ├── security.html           # Security dashboard
│               ├── forgot-password.html    # Password reset
│               ├── css/
│               │   └── style.css           # Global styles
│               ├── js/
│               │   ├── login.js
│               │   ├── admin.js
│               │   ├── student.js
│               │   ├── warden.js
│               │   ├── hod.js
│               │   └── security.js
│               └── assets/
│                   └── pes-girls-hostel.jpg
└── uploads/
    └── students/                           # Student photos (created at runtime)
```

---

## 🔑 Key Functionalities

### 1. Authentication & Authorization
- BCrypt password hashing
- Role-based access control (RBAC)
- Session management
- Secure password reset

### 2. Student Photo Management
- Upload student photos (JPG, PNG)
- Photo size validation (max 5MB)
- Unique filename generation
- Photo display in leave slips and verification

### 3. QR Code System
- Unique QR code per approved leave
- Base64 encoded PNG format
- Secure token-based verification
- Prevents duplicate usage

### 4. Notification System
- In-app notifications for all users
- Parent SMS/Email notification events:
  - HOD approves leave
  - Warden rejects leave
  - Student exits hostel
  - Student returns to hostel

### 5. Gate Management
- Single gate record per leave
- Exit time recording
- Return time recording
- Currently outside student tracking
- Daily movement reports

### 6. Dashboard Analytics
- Real-time statistics
- Leave status distribution
- Gate activity metrics
- User activity monitoring

---

## 🌐 API Endpoints

### Authentication APIs
```
POST /api/auth/login              # User login
POST /api/auth/logout             # User logout
POST /api/auth/forgot-password    # Password reset request
POST /api/auth/reset-password     # Reset password
```

### Admin APIs
```
GET  /api/admin/dashboard/stats   # Dashboard statistics
GET  /api/admin/users             # Get all users
POST /api/admin/users             # Create user
PUT  /api/admin/users/{id}        # Update user
GET  /api/admin/students          # Get all students
POST /api/admin/students          # Create student
POST /api/admin/students/{id}/photo  # Upload student photo
GET  /api/admin/leaves            # Get all leaves
GET  /api/admin/gate-records      # Get all gate records
```

### Student APIs
```
GET  /api/student/profile         # Get student profile
GET  /api/student/dashboard/stats # Dashboard statistics
POST /api/student/leave/apply     # Apply for leave
GET  /api/student/leaves          # Get my leaves
GET  /api/student/leaves/{id}     # Get leave details
GET  /api/student/notifications   # Get notifications
PUT  /api/student/notifications/{id}/read  # Mark as read
```

### Warden APIs
```
GET  /api/warden/dashboard/stats  # Dashboard statistics
GET  /api/warden/leaves/pending   # Get pending leaves
GET  /api/warden/leaves           # Get all leaves
GET  /api/warden/leaves/{id}      # Get leave details
POST /api/warden/leaves/{id}/approve  # Approve leave
POST /api/warden/leaves/{id}/reject   # Reject leave
```

### HOD APIs
```
GET  /api/hod/dashboard/stats     # Dashboard statistics
GET  /api/hod/leaves/pending      # Get warden-approved leaves
GET  /api/hod/leaves              # Get all leaves
GET  /api/hod/leaves/{id}         # Get leave details
POST /api/hod/leaves/{id}/approve # Approve leave (generates QR)
POST /api/hod/leaves/{id}/reject  # Reject leave
```

### Security APIs
```
GET  /api/security/dashboard/stats     # Dashboard statistics
POST /api/security/verify-qr           # Verify QR code
POST /api/security/record-exit         # Record exit
POST /api/security/record-return       # Record return
GET  /api/security/gate-records        # Get gate records
GET  /api/security/gate-records/today/exits   # Today's exits
GET  /api/security/gate-records/today/returns # Today's returns
```

---

## 🐛 Troubleshooting

### Issue: Compilation Errors - Cannot find symbol (getters/setters)

**Problem:** Maven compilation fails with "cannot find symbol" errors for getters/setters

**Solution:**
This happens because Lombok requires annotation processing to be enabled.

**For IntelliJ IDEA:**
1. Go to File → Settings → Build, Execution, Deployment → Compiler → Annotation Processors
2. Enable "Enable annotation processing"
3. File → Invalidate Caches / Restart
4. Rebuild project

**For VS Code:**
1. Install "Lombok Annotations Support for VS Code" extension
2. Reload VS Code
3. Clean and rebuild

**For Eclipse:**
1. Download lombok.jar from https://projectlombok.org/download
2. Run: `java -jar lombok.jar`
3. Select Eclipse installation directory
4. Restart Eclipse

After enabling Lombok, run:
```bash
mvn clean compile
```

---

### Issue: Application won't start

**Problem:** `Failed to configure a DataSource`

**Solution:**
1. Verify MySQL is running
2. Check database credentials in `application.properties`
3. Ensure database `hostel_leave` exists

---

### Issue: Login not working

**Problem:** Invalid username or password

**Solution:**
1. Ensure database is populated (check console logs)
2. Use default credentials provided above
3. Check if user is enabled in database

---

### Issue: QR code not generating

**Problem:** Error during leave approval by HOD

**Solution:**
1. Check ZXing dependency in `pom.xml`
2. Verify Maven dependencies are properly loaded
3. Check server logs for detailed error

---

### Issue: Student photo not uploading

**Problem:** File upload fails

**Solution:**
1. Check file size (max 5MB)
2. Verify file format (JPG, JPEG, PNG only)
3. Ensure `uploads/students/` directory exists

---

### Issue: Port 8080 already in use

**Solution:**
```properties
# Change port in application.properties
server.port=8081
```

Then access at: `http://localhost:8081`

---

### Issue: MySQL connection refused

**Solution:**
1. Start MySQL service
2. Verify MySQL is listening on port 3306
3. Check firewall settings

---

### Common Errors and Solutions

**Error:** `java.lang.ClassNotFoundException: com.mysql.cj.jdbc.Driver`

**Solution:** Run `mvn clean install` to download MySQL driver

---

**Error:** `Table 'hostel_leave.users' doesn't exist`

**Solution:** 
1. Set `spring.jpa.hibernate.ddl-auto=create` for first run
2. After first run, change back to `update`

---

**Error:** `Access denied for user 'root'@'localhost'`

**Solution:** Update MySQL password in `application.properties`

---

## 📸 Screenshots

### Login Page
Professional login interface featuring the actual PES Girls' Hostel photograph.

### Admin Dashboard
Complete system oversight with real-time statistics, user management, and student management.

### Student Dashboard
Leave application, status tracking, and digital leave slip viewing with QR code.

### Warden Dashboard
Pending leave requests with student photos and details for quick review.

### HOD Dashboard
Final approval interface with warden approval details.

### Security Dashboard
QR verification screen with student photo display and exit/return recording.

---

## 📝 Notes

### Security Features
- All passwords are encrypted using BCrypt
- Role-based access control prevents unauthorized access
- SQL injection prevention through JPA
- XSS protection through input validation

### Data Validation
- Frontend validation for immediate feedback
- Backend validation for security
- Date validation prevents invalid leave requests
- File type and size validation for uploads

### Parent Notifications
Currently configured as a notification recording system. To enable actual SMS/Email:
1. Integrate SMS gateway (e.g., Twilio, AWS SNS)
2. Configure SMTP for email (e.g., Gmail SMTP)
3. Update `NotificationService.notifyParent()` method

---

## 🤝 Support

For issues, questions, or contributions:
- Check the Troubleshooting section above
- Review application logs in the console
- Verify all system requirements are met

---

## 📄 License

This project is developed for **PES Institute of Technology and Management, Shivamogga**.

---

## 🎓 Project Information

**Project Name:** SmartExit – Digital Hostel Leave & Gate Verification System  
**Institution:** PES Institute of Technology and Management  
**Location:** Shivamogga, Karnataka, India  
**Version:** 1.0.0  
**Year:** 2024

---

**Made with ❤️ for PES Girls' Hostel**

*Safe Campus... Smart Management...*
