# SmartExit Compilation Fix Guide

## Problem Summary

The SmartExit project fails to compile with the error:
```
java.lang.ExceptionInInitializerError: com.sun.tools.javac.code.TypeTag :: UNKNOWN
```

This error occurs across all files using Lombok annotations (`@Data`, `@Getter`, `@Setter`, etc.).

## Root Cause

**Maven is using Java 25.0.2, but the project requires Java 17.**

The Lombok annotation processor has compatibility issues when the JVM running Maven (Java 25) is significantly newer than the project's target Java version (Java 17). This causes the internal compiler API (`com.sun.tools.javac.code.TypeTag`) to fail during annotation processing.

## Solution: Install and Configure JDK 17

### Step 1: Download JDK 17

Download JDK 17 from one of these sources:

**Option A: Oracle JDK 17 (Recommended)**
- Visit: https://www.oracle.com/java/technologies/downloads/#java17
- Download: Windows x64 Installer (jdk-17_windows-x64_bin.exe)

**Option B: Eclipse Temurin (OpenJDK)**
- Visit: https://adoptium.net/temurin/releases/?version=17
- Download: Windows x64 MSI installer

**Option C: Amazon Corretto 17**
- Visit: https://docs.aws.amazon.com/corretto/latest/corretto-17-ug/downloads-list.html
- Download: Windows x64 MSI installer

### Step 2: Install JDK 17

1. Run the installer
2. Install to the default location (typically `C:\Program Files\Java\jdk-17` or similar)
3. Note the installation path - you'll need it for the next step

### Step 3: Set JAVA_HOME Environment Variable

#### Method A: Using Windows Settings (Persistent)

1. Press `Win + X` and select "System"
2. Click "Advanced system settings"
3. Click "Environment Variables"
4. Under "System variables", click "New"
5. Set:
   - Variable name: `JAVA_HOME`
   - Variable value: `C:\Program Files\Java\jdk-17` (or your actual JDK 17 path)
6. Find the `Path` variable under "System variables", click "Edit"
7. Add a new entry: `%JAVA_HOME%\bin`
8. Move this entry to the top of the list (so it takes precedence)
9. Click OK on all dialogs
10. **Restart your terminal/PowerShell** for changes to take effect

#### Method B: Using PowerShell (Current Session Only)

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
```

### Step 4: Verify Java Version

Open a **new** PowerShell window and run:

```powershell
java -version
```

Expected output:
```
java version "17.0.x" ...
```

Also verify Maven sees Java 17:
```powershell
mvn -version
```

Expected output:
```
Java version: 17.0.x, vendor: Oracle Corporation (or Eclipse Adoptium/Amazon)
```

### Step 5: Compile the Project

Navigate to the SmartExit directory and run:

```powershell
cd "C:\Users\Keerthana HS\OneDrive\Desktop\SmartExit"
mvn clean compile
```

The compilation should now succeed without Lombok errors.

## What Was Fixed in pom.xml

The following changes were made to `pom.xml` to properly configure Lombok and Java 17:

1. **Added Maven Enforcer Plugin** - Validates Java 17 is being used
2. **Updated maven-compiler-plugin** to version 3.13.0
3. **Updated Lombok** to version 1.18.34 (latest stable)
4. **Configured annotation processor paths** - Ensures Lombok processes annotations correctly
5. **Set explicit source/target** to Java 17

## Alternative: Use Maven Toolchains (Advanced)

If you need to keep Java 25 as your default and only use Java 17 for this project, you can configure Maven Toolchains:

1. Create `~/.m2/toolchains.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<toolchains>
  <toolchain>
    <type>jdk</type>
    <provides>
      <version>17</version>
    </provides>
    <configuration>
      <jdkHome>C:\Program Files\Java\jdk-17</jdkHome>
    </configuration>
  </toolchain>
</toolchains>
```

2. Then run Maven with:
```powershell
mvn clean compile
```

Maven will automatically use JDK 17 for this project while keeping your system Java unchanged.

## Verification Checklist

- [ ] JDK 17 is installed
- [ ] `JAVA_HOME` environment variable is set to JDK 17 path
- [ ] `java -version` shows Java 17
- [ ] `mvn -version` shows Java 17
- [ ] Terminal/PowerShell was restarted after setting environment variables
- [ ] `mvn clean compile` succeeds without errors

## Technical Details

### Why This Error Occurs

Lombok uses the internal Java Compiler API (`com.sun.tools.javac`) to generate getters, setters, and other boilerplate code during compilation. When the JVM running Maven is much newer than the target Java version, internal compiler APIs may have changed or been removed, causing initialization failures.

### Files Using Lombok Annotations

The following entity classes use `@Data` annotation (which generates getters/setters/toString/equals/hashCode):

- `src/main/java/com/smartexit/entity/User.java`
- `src/main/java/com/smartexit/entity/Student.java`
- `src/main/java/com/smartexit/entity/LeaveRequest.java`
- `src/main/java/com/smartexit/entity/GateRecord.java`
- `src/main/java/com/smartexit/entity/Notification.java`

DTO classes:
- `src/main/java/com/smartexit/dto/LoginRequest.java`
- `src/main/java/com/smartexit/dto/LoginResponse.java`
- `src/main/java/com/smartexit/dto/ApiResponse.java`

**These annotations must remain** - do not remove them or manually add getters/setters.

## Support

If you continue to experience issues:

1. Ensure you've restarted your terminal after setting environment variables
2. Check that no other Java installations are interfering (run `where java` to see all Java executables in PATH)
3. Verify Maven is using the correct Java with `mvn -version`
4. Try the Maven Toolchains approach if setting JAVA_HOME system-wide is problematic

## Next Steps After Compilation Succeeds

Once `mvn clean compile` succeeds:

1. Run the application:
   ```powershell
   mvn spring-boot:run
   ```

2. Set up the MySQL database (see README.md)

3. Access the application at http://localhost:8080
