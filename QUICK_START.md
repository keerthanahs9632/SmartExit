# SmartExit - Quick Start Guide

## ⚡ Fast Setup (5 Minutes)

### Prerequisites Checklist
- ✅ **Java 17 installed** (`java -version` must show 17.x)
- ✅ Maven installed (`mvn -version`)
- ✅ MySQL installed and running
- ✅ IDE with Lombok support (IntelliJ IDEA recommended)

> **⚠️ IMPORTANT:** This project **requires Java 17**. If you have Java 25 or any other version, you must install JDK 17 and set `JAVA_HOME` to point to it. See **COMPILATION_FIX.md** for detailed instructions.

### Quick Java 17 Check
```powershell
java -version
# Should show: java version "17.0.x"

mvn -version
# Should show: Java version: 17.0.x
```

If you see any other version (like 25.0.2), **stop here** and follow [COMPILATION_FIX.md](COMPILATION_FIX.md) first.

---

## Step 1: Database Setup (1 minute)

```sql
-- Open MySQL command line or MySQL Workbench
-- Run these commands:

CREATE DATABASE hostel_leave;
-- Done!
```

---

## Step 2: Configure Database (30 seconds)

Edit `src/main/resources/application.properties`:

```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL root password.

---

## Step 3: Enable Lombok in IDE (1 minute)

### IntelliJ IDEA (Recommended)
1. File → Settings → Plugins
2. Search "Lombok" → Install
3. File → Settings → Build → Compiler → Annotation Processors
4. ✅ Enable annotation processing
5. Click OK → Restart IDE

### VS Code
1. Install extension: "Lombok Annotations Support for VS Code"
2. Reload VS Code

---

## Step 4: Run Application (1 minute)

### Option A: Using IDE
1. Open project in IntelliJ IDEA / VS Code
2. Right-click `SmartExitApplication.java`
3. Click "Run"

### Option B: Using Terminal
```bash
mvn spring-boot:run
```

---

## Step 5: Access Application (Immediate)

Open browser and go to:
```
http://localhost:8080
```

You should see the **SmartExit Login Page** with the PES Girls' Hostel image!

---

## 🎯 Test Accounts

Login with these pre-configured accounts:

| Role | Username | Password |
|------|----------|----------|
| **Admin** | admin | admin123 |
| **Student** | student1 | student123 |
| **Warden** | warden | warden123 |
| **HOD** | hod | hod123 |
| **Security** | security | security123 |

---

## 🚀 Test The Complete Workflow

### 1. Create a Student (Admin)
- Login as **admin** / **admin123**
- Go to "Student Management"
- Click "Add Student"
- Fill in details (or use existing student1/student2)

### 2. Upload Student Photo (Admin)
- In Student Management table
- Click "Photo" button for a student
- Upload a photo (JPG/PNG, max 5MB)

### 3. Apply for Leave (Student)
- Logout and login as **student1** / **student123**
- Click "Apply Leave"
- **Important:** Return date must be at least 1 day after exit date!
- Example: Exit: Nov 27 → Return: Nov 28 ✅
- Submit application

### 4. Approve as Warden
- Logout and login as **warden** / **warden123**
- Go to "Pending Requests"
- Click "View" to see student details and photo
- Click "Approve" (or "Reject" with reason)

### 5. Final Approve as HOD
- Logout and login as **hod** / **hod123**
- Go to "Pending Requests"
- Review warden-approved request
- Click "Approve"
- **QR Code is automatically generated!**

### 6. View Digital Leave Slip (Student)
- Logout and login as **student1** / **student123**
- Go to "My Leaves"
- Click "Slip" button
- See digital leave slip with:
  - Student photo
  - Approval details
  - **QR Code**
- Can print this slip!

### 7. Record Exit (Security)
- Logout and login as **security** / **security123**
- Go to "Verify QR"
- Enter the QR token (from leave slip)
- System shows:
  - Student photo
  - Student details
  - Leave information
- Click "RECORD EXIT"
- **Parent is notified!**

### 8. Record Return (Security)
- Same security dashboard
- Scan/enter same QR code again
- System recognizes student already exited
- Click "RECORD RETURN"
- **Parent is notified of return!**

### 9. View Analytics (Admin)
- Login as **admin**
- Dashboard shows real-time statistics:
  - Students currently outside
  - Today's exits and returns
  - Pending leaves
  - Approval statistics

---

## ⚠️ Common Issues & Quick Fixes

### "Cannot find symbol" errors during compilation
**Fix:** Enable Lombok annotation processing in your IDE (see Step 3)

### "Access denied for user 'root'@'localhost'"
**Fix:** Update MySQL password in `application.properties`

### Port 8080 already in use
**Fix:** Change port in `application.properties`:
```properties
server.port=8081
```
Then access at `http://localhost:8081`

### Database tables not created
**Fix:** Set in `application.properties`:
```properties
spring.jpa.hibernate.ddl-auto=create
```
Run once, then change back to `update`

---

## 📱 Mobile Testing

The application is fully responsive! Test on mobile:
1. Find your computer's local IP (e.g., 192.168.1.5)
2. On mobile browser, go to: `http://YOUR_IP:8080`
3. Login with security account to test QR scanning
4. Mobile-friendly interface auto-adjusts

---

## 🎓 Important Notes

### Date Validation Rule
Return date MUST be at least 1 day after exit date:
- ❌ Same day not allowed: Nov 27 → Nov 27
- ✅ Minimum gap: Nov 27 → Nov 28
- ✅ Longer gap: Nov 27 → Dec 1

### Approval Workflow
Leave requests follow strict workflow:
1. Student applies
2. Warden reviews (must approve first)
3. HOD reviews (only sees warden-approved)
4. QR generated only after HOD approval
5. Security uses QR for exit/return

### Parent Notifications
System records parent notifications for:
- HOD approval
- Warden rejection
- Student exit
- Student return

---

## 📧 Need Help?

1. Check the main README.md for detailed documentation
2. Review troubleshooting section
3. Check application logs in console
4. Verify all system requirements are met

---

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Login page shows PES hostel image
- ✅ Can create and login with different roles
- ✅ Student can apply leave with date validation
- ✅ Warden sees pending requests
- ✅ HOD approves and generates QR code
- ✅ Security can verify QR and record exit/return
- ✅ Dashboards show real database statistics
- ✅ Leave slip displays with student photo and QR code

---

**Made with ❤️ for PES Girls' Hostel, Shivamogga**

*Safe Campus... Smart Management...*
