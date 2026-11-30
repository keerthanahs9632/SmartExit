// ============================================================
// SmartExit Admin Dashboard JavaScript
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    // --------------------------------------------------------
    // AUTHENTICATION
    // --------------------------------------------------------

    const userRole = localStorage.getItem("userRole");

    if (userRole !== "ADMIN") {
        window.location.href = "index.html";
        return;
    }

    const fullName = localStorage.getItem("fullName");

    const userNameElement = document.getElementById("userName");

    if (userNameElement) {
        userNameElement.textContent =
            fullName || "System Administrator";
    }

    const dashboardName =
        document.getElementById("dashboardAdminName");

    if (dashboardName) {
        dashboardName.textContent =
            fullName || "System Administrator";
    }

    // Create required modals dynamically
    createAdminModals();

    // Load dashboard
    showSection("dashboard");

});


// ============================================================
// PHONE INPUT
// ============================================================

function setupPhoneInput(id) {

    const input = document.getElementById(id);

    if (!input) {
        return;
    }

    input.setAttribute("maxlength", "10");
    input.setAttribute("minlength", "10");
    input.setAttribute("inputmode", "numeric");
    input.setAttribute("pattern", "[0-9]{10}");

    input.addEventListener("input", function () {

        this.value = this.value
            .replace(/\D/g, "")
            .substring(0, 10);

    });
}


// ============================================================
// SECTION NAVIGATION
// ============================================================

function showSection(section) {

    const sectionMap = {

        dashboard: "dashboardSection",
        users: "usersSection",
        students: "studentsSection",
        leaves: "leavesSection",
        gates: "gatesSection"

    };

    Object.values(sectionMap).forEach(function (id) {

        const element =
            document.getElementById(id);

        if (element) {
            element.style.display = "none";
        }

    });

    const selectedSection =
        document.getElementById(sectionMap[section]);

    if (selectedSection) {
        selectedSection.style.display = "block";
    }

    const titles = {

        dashboard: "Dashboard",
        users: "User Management",
        students: "Student Management",
        leaves: "Leave Requests",
        gates: "Gate Records"

    };

    const pageTitle =
        document.getElementById("pageTitle");

    if (pageTitle) {
        pageTitle.textContent =
            titles[section] || "Dashboard";
    }


    // Load required data

    if (section === "dashboard") {
        loadDashboardStats();
    }

    if (section === "users") {
        loadUsers();
    }

    if (section === "students") {
        loadStudents();
    }

    if (section === "leaves") {
        loadLeaves();
    }

    if (section === "gates") {
        loadGateRecords();
    }
}


// ============================================================
// DASHBOARD STATISTICS
// ============================================================

async function loadDashboardStats() {

    try {

        const response =
            await fetch("/api/admin/dashboard/stats");

        if (!response.ok) {
            throw new Error("Failed to load dashboard statistics");
        }

        const stats =
            await response.json();

        setElementText(
            "totalUsers",
            stats.totalUsers ?? 0
        );

        setElementText(
            "totalStudents",
            stats.totalStudents ?? 0
        );

        setElementText(
            "pendingLeaves",
            stats.pendingLeaves ?? 0
        );

        setElementText(
            "wardenApproved",
            stats.wardenApproved ?? 0
        );

        setElementText(
            "hodApproved",
            stats.hodApproved ?? 0
        );

        setElementText(
            "rejectedLeaves",
            stats.rejectedLeaves ?? 0
        );

        setElementText(
            "studentsOutside",
            stats.studentsOutside ?? 0
        );

        setElementText(
            "todayExits",
            stats.todayExits ?? 0
        );

        setElementText(
            "todayReturns",
            stats.todayReturns ?? 0
        );

        setElementText(
            "activeUsers",
            stats.activeUsers ?? 0
        );

    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

        showMessage(
            "Failed to load dashboard statistics.",
            "danger"
        );
    }
}


// ============================================================
// HELPER
// ============================================================

function setElementText(id, value) {

    const element =
        document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


// ============================================================
// USERS
// ============================================================

async function loadUsers() {

    const tbody =
        document.getElementById("usersTableBody");

    if (tbody) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center;">
                    Loading users...
                </td>
            </tr>
        `;

    }

    try {

        const response =
            await fetch("/api/admin/users");

        if (!response.ok) {
            throw new Error("Failed to load users");
        }

        const users =
            await response.json();

        renderUsers(users);

    } catch (error) {

        console.error(
            "Users loading error:",
            error
        );

        if (tbody) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="8"
                        style="text-align:center;color:#c62828;">
                        Failed to load users
                    </td>
                </tr>
            `;

        }

        showMessage(
            "Failed to load users.",
            "danger"
        );
    }
}


// ============================================================
// RENDER USERS
// ============================================================

function renderUsers(users) {

    const tbody =
        document.getElementById("usersTableBody");

    if (!tbody) {
        return;
    }

    tbody.innerHTML = "";

    if (!users || users.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center;">
                    No users found
                </td>
            </tr>
        `;

        return;
    }


    users.forEach(function (user) {

        const tr =
            document.createElement("tr");

        tr.innerHTML = `

            <td>
                ${escapeHtml(user.username || "")}
            </td>

            <td>
                ${escapeHtml(user.fullName || "")}
            </td>

            <td>
                ${escapeHtml(user.email || "")}
            </td>

            <td>
                ${escapeHtml(user.phone || "-")}
            </td>

            <td>

                <span style="
                    display:inline-block;
                    padding:5px 9px;
                    border-radius:15px;
                    background:#e8f0ff;
                    color:#3157a5;
                    font-size:11px;
                    font-weight:700;
                ">

                    ${escapeHtml(user.role || "")}

                </span>

            </td>

            <td>

                <span class="${
                    user.enabled
                        ? "status-active"
                        : "status-inactive"
                }">

                    ${
                        user.enabled
                            ? "Active"
                            : "Disabled"
                    }

                </span>

            </td>

            <td>

                <button
                    type="button"
                    class="btn-small ${
                        user.enabled
                            ? "btn-delete"
                            : "btn-view"
                    }"
                    title="${
                        user.enabled
                            ? "Disable user"
                            : "Enable user"
                    }"
                    onclick="toggleUserStatus(
                        ${user.id},
                        ${user.enabled}
                    )">

                    <i class="bi ${
                        user.enabled
                            ? "bi-person-slash"
                            : "bi-person-check"
                    }"></i>

                    ${
                        user.enabled
                            ? "Disable"
                            : "Enable"
                    }

                </button>

            </td>

            <td>

                <button
                    type="button"
                    class="btn-small btn-edit"
                    onclick="editUser(${user.id})"
                    title="Edit">

                    <i class="bi bi-pencil"></i>

                </button>

                <button
                    type="button"
                    class="btn-small btn-delete"
                    onclick="deleteUser(${user.id})"
                    title="Delete">

                    <i class="bi bi-trash"></i>

                </button>

            </td>

        `;

        tbody.appendChild(tr);

    });
}


// ============================================================
// ADD USER MODAL
// ============================================================

function openAddUserModal() {

    const form =
        document.getElementById("userForm");

    if (form) {
        form.reset();
    }

    document.getElementById("editUserId").value = "";

    document.getElementById("userModalTitle").textContent =
        "Add User";

    document.getElementById("newPassword").required = true;

    document.getElementById("newPassword").placeholder =
        "Enter password";

    document.getElementById("userDepartmentGroup").style.display =
        "none";

    document.getElementById("userHostelBlockGroup").style.display =
        "none";

    document.getElementById("userAvailabilityGroup").style.display =
        "none";

    // Reset conditional required fields
    const departmentInput =
        document.getElementById("newDepartment");

    const hostelBlockInput =
        document.getElementById("newHostelBlock");

    if (departmentInput) {
        departmentInput.required = false;
    }

    if (hostelBlockInput) {
        hostelBlockInput.required = false;
    }

    showModal("userModal");

    setupPhoneInput("newPhone");
}


// ============================================================
// ROLE CHANGE
// ============================================================

function handleUserRoleChange() {

    const role =
        getInputValue("newRole");

    const departmentGroup =
        document.getElementById("userDepartmentGroup");

    const hostelGroup =
        document.getElementById("userHostelBlockGroup");

    const availabilityGroup =
        document.getElementById("userAvailabilityGroup");

    const departmentInput =
        document.getElementById("newDepartment");

    const hostelBlockInput =
        document.getElementById("newHostelBlock");


    if (
        role === "HOD" ||
        role === "HOD_ALTERNATE"
    ) {

        departmentGroup.style.display = "block";

        if (departmentInput) {
            departmentInput.required = true;
        }

    } else {

        departmentGroup.style.display = "none";

        if (departmentInput) {
            departmentInput.required = false;
        }

    }


    if (role === "WARDEN") {

        hostelGroup.style.display = "block";

        if (hostelBlockInput) {
            hostelBlockInput.required = true;
        }

    } else {

        hostelGroup.style.display = "none";

        if (hostelBlockInput) {
            hostelBlockInput.required = false;
        }

    }


    if (
        role === "WARDEN" ||
        role === "HOD" ||
        role === "HOD_ALTERNATE"
    ) {

        availabilityGroup.style.display = "block";

    } else {

        availabilityGroup.style.display = "none";

    }

}


// ============================================================
// CREATE USER
// ============================================================

async function createUser() {

    const id =
        getInputValue("editUserId");

    const username =
        getInputValue("newUsername");

    const fullName =
        getInputValue("newFullName");

    const email =
        getInputValue("newEmail");

    const password =
        getInputValue("newPassword");

    const phone =
        getInputValue("newPhone");

    const role =
        getInputValue("newRole");

    const department =
        getInputValue("newDepartment");

    const hostelBlock =
        getInputValue("newHostelBlock");

    const availableToday =
        document.getElementById("newAvailableToday")?.checked || false;


    // --------------------------------------------------------
    // REQUIRED FIELD VALIDATION
    // --------------------------------------------------------

    if (
        !username ||
        !fullName ||
        !email ||
        !phone ||
        !role
    ) {

        showMessage(
            "Please fill all required fields.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PASSWORD REQUIRED ONLY FOR NEW USER
    // --------------------------------------------------------

    if (!id && !password) {

        showMessage(
            "Password is required when creating a user.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // EMAIL VALIDATION
    // --------------------------------------------------------

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

        showMessage(
            "Please enter a valid email address.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PHONE VALIDATION
    // --------------------------------------------------------

    if (
        !/^[0-9]{10}$/.test(phone)
    ) {

        showMessage(
            "Phone number must contain exactly 10 digits.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // HOD DEPARTMENT VALIDATION
    // --------------------------------------------------------

    if (
        (role === "HOD" ||
         role === "HOD_ALTERNATE") &&
        !department
    ) {

        showMessage(
            "Department is required for HOD and HOD Alternate Professor.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // WARDEN HOSTEL BLOCK VALIDATION
    // --------------------------------------------------------

    if (
        role === "WARDEN" &&
        !hostelBlock
    ) {

        showMessage(
            "Hostel Block is required for Warden.",
            "warning"
        );

        return;
    }


    const user = {

        username: username,
        fullName: fullName,
        email: email,
        phone: phone,
        role: role,
        department: department || null,
        hostelBlock: hostelBlock || null,
        enabled: true

    };


    if (!id) {

        user.password = password;

        user.availableToday = availableToday;

    } else {

        /*
         * IMPORTANT:
         * Do not send availableToday during normal editing.
         * Daily availability is controlled from the
         * Warden/HOD/HOD Alternate dashboard.
         */

        if (password) {
            user.password = password;
        }

    }


    try {

        let response;

        if (!id) {

            response =
                await fetch("/api/admin/users", {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify(user)

                });

        } else {

            response =
                await fetch(
                    `/api/admin/users/${id}`,
                    {

                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify(user)

                    }
                );

        }


        const result =
            await response.json();


        if (result.success) {

            showMessage(
                id
                    ? "User updated successfully."
                    : "User created successfully.",
                "success"
            );

            closeModal("userModal");

            loadUsers();

            loadDashboardStats();

        } else {

            showMessage(
                result.message ||
                "Operation failed.",
                "danger"
            );

        }

    } catch (error) {

        console.error(
            "User save error:",
            error
        );

        showMessage(
            "Server error while saving user.",
            "danger"
        );
    }
}


// ============================================================
// EDIT USER
// ============================================================

async function editUser(id) {

    try {

        const response =
            await fetch(
                `/api/admin/users/${id}`
            );

        if (!response.ok) {
            throw new Error("Failed to load user");
        }

        const user =
            await response.json();

        openEditUserModal(user);

    } catch (error) {

        console.error(error);

        showMessage(
            "Failed to load user details.",
            "danger"
        );
    }
}


// ============================================================
// OPEN EDIT USER MODAL
// ============================================================

function openEditUserModal(user) {

    document.getElementById("userModalTitle").textContent =
        "Edit User";

    setInputValue(
        "editUserId",
        user.id
    );

    setInputValue(
        "newUsername",
        user.username
    );

    setInputValue(
        "newFullName",
        user.fullName
    );

    setInputValue(
        "newEmail",
        user.email
    );

    setInputValue(
        "newPhone",
        user.phone || ""
    );

    setInputValue(
        "newDepartment",
        user.department || ""
    );

    setInputValue(
        "newHostelBlock",
        user.hostelBlock || ""
    );

    const role =
        document.getElementById("newRole");

    role.value =
        user.role || "";

    const password =
        document.getElementById("newPassword");

    password.value = "";

    password.required = false;

    password.placeholder =
        "Leave blank to keep current password";


    /*
     * Daily availability is NOT controlled from
     * Edit User.
     *
     * It is controlled from:
     * Warden Dashboard
     * HOD Dashboard
     * HOD Alternate Dashboard
     */

    handleUserRoleChange();

    showModal("userModal");

    setupPhoneInput("newPhone");
}


// ============================================================
// TOGGLE USER STATUS
// ============================================================

async function toggleUserStatus(
    id,
    currentStatus
) {

    try {

        const response =
            await fetch(
                `/api/admin/users/${id}`
            );

        if (!response.ok) {
            throw new Error("Failed to load user");
        }

        const user =
            await response.json();


        user.enabled =
            !Boolean(currentStatus);


        /*
         * Preserve all existing user information.
         */

        const updateResponse =
            await fetch(
                `/api/admin/users/${id}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify(user)

                }
            );


        const result =
            await updateResponse.json();


        if (result.success) {

            showMessage(
                user.enabled
                    ? "User enabled successfully."
                    : "User disabled successfully.",
                "success"
            );

            loadUsers();

            loadDashboardStats();

        } else {

            showMessage(
                result.message ||
                "Failed to change user status.",
                "danger"
            );

        }

    } catch (error) {

        console.error(error);

        showMessage(
            "Failed to change user status.",
            "danger"
        );
    }
}


// ============================================================
// DELETE USER
// ============================================================

async function deleteUser(id) {

    const confirmed =
        await showConfirmModal(
            "Are you sure you want to delete this user?"
        );

    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `/api/admin/users/${id}`,
                {
                    method: "DELETE"
                }
            );


        const result =
            await response.json();


        if (result.success) {

            showMessage(
                "User deleted successfully.",
                "success"
            );

            loadUsers();

            loadDashboardStats();

        } else {

            showMessage(
                result.message ||
                "Failed to delete user.",
                "danger"
            );

        }

    } catch (error) {

        console.error(error);

        showMessage(
            "Failed to delete user.",
            "danger"
        );
    }
}


// ============================================================
// STUDENTS
// ============================================================

async function loadStudents() {

    const tbody =
        document.getElementById(
            "studentsTableBody"
        );

    if (tbody) {

        tbody.innerHTML = `
            <tr>
                <td colspan="11"
                    style="text-align:center;">
                    Loading students...
                </td>
            </tr>
        `;

    }


    try {

        const response =
            await fetch(
                "/api/admin/students"
            );

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students =
            await response.json();

        renderStudents(students);

    } catch (error) {

        console.error(error);

        if (tbody) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="11"
                        style="text-align:center;color:#c62828;">
                        Failed to load students
                    </td>
                </tr>
            `;

        }

        showMessage(
            "Failed to load students.",
            "danger"
        );
    }
}


// ============================================================
// RENDER STUDENTS
// ============================================================

function renderStudents(students) {

    const tbody =
        document.getElementById(
            "studentsTableBody"
        );

    if (!tbody) {
        return;
    }

    tbody.innerHTML = "";


    if (!students || students.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="11"
                    style="text-align:center;">
                    No students found
                </td>
            </tr>
        `;

        return;
    }


    students.forEach(function (student) {

        const user =
            student.user || {};

        /*
         * Use the real uploaded photo.
         * No default image is used.
         */
        const photo =
            getStudentPhotoUrl(
                student.photoPath
            );


        const tr =
            document.createElement("tr");


        tr.innerHTML = `

            <td>

                ${
                    photo
                        ? `
                            <img
                                src="${escapeHtml(photo)}"
                                class="student-profile-image"
                                alt="Student Photo"
                                onclick="openStudentPhoto(
                                    '${escapeJs(photo)}',
                                    '${escapeJs(
                                        user.fullName || "Student"
                                    )}'
                                )"
                            >
                        `
                        : `
                            <div
                                class="student-profile-icon"
                                title="No photo available">
                                <i class="bi bi-person-circle"></i>
                            </div>
                        `
                }

            </td>

            <td>
                ${escapeHtml(
                    user.username || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    user.fullName || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.usn || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.department || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.semester || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.hostelBlock || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.roomNumber || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.parentName || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.parentPhone || ""
                )}
            </td>

            <td>
                <button
                    type="button"
                    class="btn-small btn-edit"
                    onclick="editStudent(${student.id})"
                    title="Edit">
                    <i class="bi bi-pencil"></i>
                    Edit
                </button>
            </td>

        `;

        tbody.appendChild(tr);

    });
}


// ============================================================
// STUDENT PHOTO URL
// ============================================================

function getStudentPhotoUrl(photoPath) {

    if (!photoPath || !String(photoPath).trim()) {
        return "";
    }

    let photo =
        String(photoPath).trim();

    /*
     * Backend stores something like:
     *
     * uploads/students/student_1_xxx.jpg
     *
     * Browser needs:
     *
     * /uploads/students/student_1_xxx.jpg
     */

    if (!photo.startsWith("/")) {
        photo = "/" + photo;
    }

    return photo;
}


// ============================================================
// STUDENT PHOTO
// ============================================================

function openStudentPhoto(photo, name) {

    const modal =
        document.getElementById(
            "studentPhotoModal"
        );

    if (!modal) {
        return;
    }


    const image =
        document.getElementById(
            "largeStudentPhoto"
        );

    const studentName =
        document.getElementById(
            "largeStudentName"
        );


    image.src = photo;


    studentName.textContent =
        name || "Student";


    modal.style.display = "flex";
}


// ============================================================
// CLOSE STUDENT PHOTO
// ============================================================

function closeStudentPhoto() {

    const modal =
        document.getElementById(
            "studentPhotoModal"
        );

    if (modal) {
        modal.style.display = "none";
    }
}


// ============================================================
// ADD STUDENT
// ============================================================

function openAddStudentModal() {

    const form =
        document.getElementById(
            "studentForm"
        );

    if (form) {
        form.reset();
    }


    setInputValue(
        "studentEditId",
        ""
    );


    document.getElementById(
        "studentModalTitle"
    ).textContent =
        "Add Student";


    const password =
        document.getElementById(
            "studentPassword"
        );

    if (password) {

        password.value = "";

        password.required = true;

        password.placeholder =
            "Enter password";

        password.disabled = false;

    }


    /*
     * Reset photo input.
     */
    const photoInput =
        document.getElementById(
            "studentPhoto"
        );

    if (photoInput) {
        photoInput.value = "";
        photoInput.required = true;
    }


    /*
     * Enable user fields again because this
     * modal may have previously been used
     * for editing a student.
     */
    const username =
        document.getElementById(
            "studentUsername"
        );

    const fullName =
        document.getElementById(
            "studentFullName"
        );

    const email =
        document.getElementById(
            "studentEmail"
        );

    const phone =
        document.getElementById(
            "studentPhone"
        );


    if (username) {
        username.disabled = false;
    }

    if (fullName) {
        fullName.disabled = false;
    }

    if (email) {
        email.disabled = false;
    }

    if (phone) {
        phone.disabled = false;
    }


    showModal("studentModal");

    setupPhoneInput(
        "studentPhone"
    );

    setupPhoneInput(
        "studentParentPhone"
    );
}


// ============================================================
// CREATE STUDENT
// ============================================================

async function createStudent() {

    const studentId =
        getInputValue("studentEditId");


    // --------------------------------------------------------
    // EDIT EXISTING STUDENT
    // --------------------------------------------------------

    if (studentId) {

        await updateStudent(studentId);

        return;

    }


    // --------------------------------------------------------
    // CREATE NEW STUDENT
    // --------------------------------------------------------

    const username =
        getInputValue("studentUsername");

    const fullName =
        getInputValue("studentFullName");

    const email =
        getInputValue("studentEmail");

    const password =
        getInputValue("studentPassword");

    const phone =
        getInputValue("studentPhone");

    const usn =
        getInputValue("studentUsn");

    const department =
        getInputValue("studentDepartment");

    const semester =
        getInputValue("studentSemester");

    const parentName =
        getInputValue("studentParentName");

    const relationship =
        getInputValue("studentRelationship");

    const parentPhone =
        getInputValue("studentParentPhone");

    const parentEmail =
        getInputValue("studentParentEmail");

    const hostelBlock =
        getInputValue("studentHostelBlock");

    const roomNumber =
        getInputValue("studentRoomNumber");


    // --------------------------------------------------------
    // PHOTO IS COMPULSORY WHEN ADDING STUDENT
    // --------------------------------------------------------

    const photoInput =
        document.getElementById(
            "studentPhoto"
        );


    if (
        !photoInput ||
        !photoInput.files ||
        photoInput.files.length === 0
    ) {

        showMessage(
            "Student photo is required.",
            "warning"
        );

        return;
    }


    const photoFile =
        photoInput.files[0];


    // --------------------------------------------------------
    // REQUIRED FIELD VALIDATION
    // --------------------------------------------------------

    if (
        !username ||
        !fullName ||
        !email ||
        !password ||
        !phone ||
        !usn ||
        !department ||
        !semester ||
        !parentName ||
        !relationship ||
        !parentPhone ||
        !parentEmail ||
        !hostelBlock ||
        !roomNumber
    ) {

        showMessage(
            "Please fill all required student fields.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // STUDENT EMAIL VALIDATION
    // --------------------------------------------------------

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

        showMessage(
            "Please enter a valid student email address.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // STUDENT PHONE VALIDATION
    // --------------------------------------------------------

    if (
        !/^[0-9]{10}$/.test(phone)
    ) {

        showMessage(
            "Student phone number must contain exactly 10 digits.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PARENT PHONE VALIDATION
    // --------------------------------------------------------

    if (
        !/^[0-9]{10}$/.test(parentPhone)
    ) {

        showMessage(
            "Parent phone number must contain exactly 10 digits.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PARENT EMAIL VALIDATION
    // --------------------------------------------------------

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail)
    ) {

        showMessage(
            "Please enter a valid parent email address.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PHOTO VALIDATION
    // --------------------------------------------------------

    if (!photoFile.type.startsWith("image/")) {

        showMessage(
            "Please select a valid image file.",
            "warning"
        );

        return;
    }


    /*
     * Maximum photo size = 5 MB.
     */
    if (
        photoFile.size >
        5 * 1024 * 1024
    ) {

        showMessage(
            "Student photo must be less than 5 MB.",
            "warning"
        );

        return;
    }


    const requestData = {

        user: {

            username: username,
            fullName: fullName,
            email: email,
            password: password,
            phone: phone,
            role: "STUDENT",
            enabled: true,
            availableToday: false

        },


        student: {

            usn: usn,
            department: department,
            semester: semester,
            parentName: parentName,
            relationship: relationship,
            parentPhone: parentPhone,
            parentEmail: parentEmail,
            hostelBlock: hostelBlock,
            roomNumber: roomNumber

        }

    };


    try {

        // ----------------------------------------------------
        // STEP 1: CREATE STUDENT
        // ----------------------------------------------------

        const response =
            await fetch(
                "/api/admin/students",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(requestData)

                }
            );


        const result =
            await response.json();


        if (!result.success) {

            showMessage(
                result.message ||
                "Failed to create student.",
                "danger"
            );

            return;
        }


        /*
         * Backend returns:
         *
         * result.data = created Student
         */
        const createdStudent =
            result.data;


        // ----------------------------------------------------
        // STEP 2: UPLOAD REQUIRED PHOTO
        // ----------------------------------------------------

        if (
            !createdStudent ||
            !createdStudent.id
        ) {

            showMessage(
                "Student was created, but student ID was not returned.",
                "danger"
            );

            return;
        }


        const photoFormData =
            new FormData();

        photoFormData.append(
            "photo",
            photoFile
        );


        const photoResponse =
            await fetch(
                `/api/admin/students/${createdStudent.id}/photo`,
                {

                    method: "POST",

                    body:
                        photoFormData

                }
            );


        const photoResult =
            await photoResponse.json();


        if (!photoResult.success) {

            /*
             * Student was created but photo upload
             * failed.
             */
            showMessage(
                "Student was created, but photo upload failed.",
                "danger"
            );

            return;
        }


        showMessage(
            "Student and photo created successfully.",
            "success"
        );


        closeModal("studentModal");

        loadStudents();

        loadDashboardStats();


    } catch (error) {

        console.error(
            "Student creation error:",
            error
        );

        showMessage(
            "Server error while creating student.",
            "danger"
        );
    }
}


// ============================================================
// EDIT STUDENT
// ============================================================

async function editStudent(id) {

    try {

        const response =
            await fetch(
                `/api/admin/students/${id}`
            );

        if (!response.ok) {
            throw new Error(
                "Failed to load student"
            );
        }

        const student =
            await response.json();

        const user =
            student.user || {};


        setInputValue(
            "studentEditId",
            student.id
        );

        setInputValue(
            "studentUsername",
            user.username || ""
        );

        setInputValue(
            "studentFullName",
            user.fullName || ""
        );

        setInputValue(
            "studentEmail",
            user.email || ""
        );

        setInputValue(
            "studentPhone",
            user.phone || ""
        );

        setInputValue(
            "studentUsn",
            student.usn || ""
        );

        setInputValue(
            "studentDepartment",
            student.department || ""
        );

        setInputValue(
            "studentSemester",
            student.semester || ""
        );

        setInputValue(
            "studentParentName",
            student.parentName || ""
        );

        setInputValue(
            "studentRelationship",
            student.relationship || ""
        );

        setInputValue(
            "studentParentPhone",
            student.parentPhone || ""
        );

        setInputValue(
            "studentParentEmail",
            student.parentEmail || ""
        );

        setInputValue(
            "studentHostelBlock",
            student.hostelBlock || ""
        );

        setInputValue(
            "studentRoomNumber",
            student.roomNumber || ""
        );


        /*
         * Reset photo input.
         *
         * Selecting a new photo is optional
         * during editing.
         */
        const photoInput =
            document.getElementById(
                "studentPhoto"
            );

        if (photoInput) {
            photoInput.value = "";
            photoInput.required = false;
        }


        /*
         * User fields are shown but the current
         * StudentService only updates Student fields.
         */

        const username =
            document.getElementById(
                "studentUsername"
            );

        const fullName =
            document.getElementById(
                "studentFullName"
            );

        const email =
            document.getElementById(
                "studentEmail"
            );

        const phone =
            document.getElementById(
                "studentPhone"
            );


        if (username) {
            username.disabled = true;
        }

        if (fullName) {
            fullName.disabled = true;
        }

        if (email) {
            email.disabled = true;
        }

        if (phone) {
            phone.disabled = true;
        }


        document.getElementById(
            "studentModalTitle"
        ).textContent =
            "Edit Student";


        const password =
            document.getElementById(
                "studentPassword"
            );

        if (password) {

            password.value = "";

            password.required = false;

            password.disabled = true;

        }


        setupPhoneInput(
            "studentParentPhone"
        );


        showModal("studentModal");

    } catch (error) {

        console.error(error);

        showMessage(
            "Failed to load student details.",
            "danger"
        );
    }
}


// ============================================================
// UPDATE STUDENT
// ============================================================

async function updateStudent(id) {

    const usn =
        getInputValue("studentUsn");

    const department =
        getInputValue("studentDepartment");

    const semester =
        getInputValue("studentSemester");

    const parentName =
        getInputValue("studentParentName");

    const relationship =
        getInputValue("studentRelationship");

    const parentPhone =
        getInputValue("studentParentPhone");

    const parentEmail =
        getInputValue("studentParentEmail");

    const hostelBlock =
        getInputValue("studentHostelBlock");

    const roomNumber =
        getInputValue("studentRoomNumber");


    /*
     * Optional photo replacement during edit.
     */
    const photoInput =
        document.getElementById(
            "studentPhoto"
        );

    const photoFile =
        photoInput &&
        photoInput.files &&
        photoInput.files.length > 0
            ? photoInput.files[0]
            : null;


    // --------------------------------------------------------
    // REQUIRED FIELD VALIDATION
    // --------------------------------------------------------

    if (
        !usn ||
        !department ||
        !semester ||
        !parentName ||
        !relationship ||
        !parentPhone ||
        !parentEmail ||
        !hostelBlock ||
        !roomNumber
    ) {

        showMessage(
            "Please fill all required student fields.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PARENT PHONE VALIDATION
    // --------------------------------------------------------

    if (
        !/^[0-9]{10}$/.test(parentPhone)
    ) {

        showMessage(
            "Parent phone number must contain exactly 10 digits.",
            "warning"
        );

        return;
    }


    // --------------------------------------------------------
    // PARENT EMAIL VALIDATION
    // --------------------------------------------------------

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail)
    ) {

        showMessage(
            "Please enter a valid parent email address.",
            "warning"
        );

        return;
    }


    /*
     * Validate new photo only if
     * the user selected one.
     */
    if (photoFile) {

        if (!photoFile.type.startsWith("image/")) {

            showMessage(
                "Please select a valid image file.",
                "warning"
            );

            return;
        }


        if (
            photoFile.size >
            5 * 1024 * 1024
        ) {

            showMessage(
                "Student photo must be less than 5 MB.",
                "warning"
            );

            return;
        }

    }


    const student = {

        usn: usn,
        department: department,
        semester: semester,
        parentName: parentName,
        relationship: relationship,
        parentPhone: parentPhone,
        parentEmail: parentEmail,
        hostelBlock: hostelBlock,
        roomNumber: roomNumber

    };


    try {

        // ----------------------------------------------------
        // UPDATE STUDENT DETAILS
        // ----------------------------------------------------

        const response =
            await fetch(
                `/api/admin/students/${id}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify(student)

                }
            );


        const result =
            await response.json();


        if (!result.success) {

            showMessage(
                result.message ||
                "Failed to update student.",
                "danger"
            );

            return;
        }


        // ----------------------------------------------------
        // UPDATE PHOTO IF A NEW PHOTO WAS SELECTED
        // ----------------------------------------------------

        if (photoFile) {

            const photoFormData =
                new FormData();

            photoFormData.append(
                "photo",
                photoFile
            );


            const photoResponse =
                await fetch(
                    `/api/admin/students/${id}/photo`,
                    {

                        method: "POST",

                        body:
                            photoFormData

                    }
                );


            const photoResult =
                await photoResponse.json();


            if (!photoResult.success) {

                showMessage(
                    "Student details updated, but photo upload failed.",
                    "warning"
                );

                closeModal("studentModal");

                loadStudents();

                loadDashboardStats();

                return;
            }

        }


        showMessage(
            photoFile
                ? "Student details and photo updated successfully."
                : "Student updated successfully.",
            "success"
        );


        closeModal("studentModal");

        loadStudents();

        loadDashboardStats();


    } catch (error) {

        console.error(error);

        showMessage(
            "Server error while updating student.",
            "danger"
        );
    }
}


// ============================================================
// LEAVES
// ============================================================

async function loadLeaves() {

    const tbody =
        document.getElementById(
            "leavesTableBody"
        );

    if (tbody) {

        tbody.innerHTML = `
            <tr>
                <td colspan="10"
                    style="text-align:center;">
                    Loading leave requests...
                </td>
            </tr>
        `;

    }


    try {

        const response =
            await fetch(
                "/api/admin/leaves"
            );

        if (!response.ok) {
            throw new Error(
                "Failed to load leaves"
            );
        }

        const result =
            await response.json();

        renderLeaves(
            result.data || []
        );

    } catch (error) {

        console.error(error);

        if (tbody) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="10"
                        style="text-align:center;color:#c62828;">
                        Failed to load leave requests
                    </td>
                </tr>
            `;

        }

        showMessage(
            "Failed to load leave requests.",
            "danger"
        );
    }
}


// ============================================================
// RENDER LEAVES
// ============================================================

function renderLeaves(leaves) {

    const tbody =
        document.getElementById(
            "leavesTableBody"
        );

    if (!tbody) {
        return;
    }

    tbody.innerHTML = "";


    if (!leaves || leaves.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="10"
                    style="text-align:center;">
                    No leave requests found
                </td>
            </tr>
        `;

        return;
    }


    leaves.forEach(function (leave) {

        const student =
            leave.student || {};

        const user =
            student.user || {};


        const tr =
            document.createElement("tr");


        tr.innerHTML = `

            <td>
                ${escapeHtml(
                    user.fullName || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.usn || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    leave.leaveType || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    leave.exitDate || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    leave.returnDate || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    leave.destination || "-"
                )}
            </td>

            <td>
                ${escapeHtml(
                    leave.reason || ""
                )}
            </td>

            <td>
                ${getStatusBadge(
                    leave.status
                )}
            </td>

            <td>
                ${escapeHtml(
                    formatDateTime(
                        leave.createdAt
                    )
                )}
            </td>

            <td>

                <button
                    type="button"
                    class="btn-small btn-view"
                    onclick="viewLeave(${leave.id})">

                    <i class="bi bi-eye"></i>

                </button>

            </td>

        `;

        tbody.appendChild(tr);

    });
}


// ============================================================
// VIEW LEAVE
// ============================================================

function viewLeave(id) {

    showInfoModal(
        "Leave Request ID: " + id
    );
}


// ============================================================
// GATE RECORDS
// ============================================================

async function loadGateRecords() {

    const tbody =
        document.getElementById(
            "gateRecordsTableBody"
        );

    if (tbody) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center;">
                    Loading gate records...
                </td>
            </tr>
        `;

    }


    try {

        const response =
            await fetch(
                "/api/admin/gate-records"
            );

        if (!response.ok) {
            throw new Error(
                "Failed to load gate records"
            );
        }

        const result =
            await response.json();

        renderGateRecords(
            result.data || []
        );

    } catch (error) {

        console.error(error);

        if (tbody) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="8"
                        style="text-align:center;color:#c62828;">
                        Failed to load gate records
                    </td>
                </tr>
            `;

        }

        showMessage(
            "Failed to load gate records.",
            "danger"
        );
    }
}


// ============================================================
// RENDER GATE RECORDS
// ============================================================

function renderGateRecords(records) {

    const tbody =
        document.getElementById(
            "gateRecordsTableBody"
        );

    if (!tbody) {
        return;
    }


    tbody.innerHTML = "";


    if (!records || records.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center;">
                    No gate records found
                </td>
            </tr>
        `;

        return;
    }


    records.forEach(function (record) {

        const student =
            record.student || {};

        const user =
            student.user || {};


        const securityName =
            record.exitSecurityId ||
            record.returnSecurityId ||
            "-";


        const action =
            record.returnTime
                ? "RETURN"
                : record.exitTime
                    ? "EXIT"
                    : "-";


        const timestamp =
            record.returnTime ||
            record.exitTime ||
            "-";


        const tr =
            document.createElement("tr");


        tr.innerHTML = `

            <td>
                ${escapeHtml(
                    user.fullName || ""
                )}
            </td>

            <td>
                ${escapeHtml(
                    student.usn || ""
                )}
            </td>

            <td>
                ${escapeHtml(action)}
            </td>

            <td>
                ${escapeHtml(
                    formatDateTime(timestamp)
                )}
            </td>

            <td>
                ${escapeHtml(
                    String(securityName)
                )}
            </td>

            <td>
                ${escapeHtml(
                    record.leaveRequest?.id || "-"
                )}
            </td>

            <td>
                ${escapeHtml(
                    record.status || ""
                )}
            </td>

            <td>
                ${action === "RETURN"
                    ? "Return recorded"
                    : action === "EXIT"
                        ? "Exit recorded"
                        : "-"
                }
            </td>

        `;


        tbody.appendChild(tr);

    });
}


// ============================================================
// STATUS BADGE
// ============================================================

function getStatusBadge(status) {

    if (!status) {
        return "";
    }


    let className = "status-pending";


    if (
        status === "HOD_APPROVED" ||
        status === "WARDEN_APPROVED" ||
        status === "EXITED" ||
        status === "RETURNED"
    ) {

        className = "status-approved";

    } else if (
        status.includes("REJECTED")
    ) {

        className = "status-rejected";

    }


    return `
        <span class="${className}">
            ${escapeHtml(status)}
        </span>
    `;
}


// ============================================================
// DATE/TIME
// ============================================================

function formatDateTime(value) {

    if (!value) {
        return "-";
    }

    try {

        return new Date(value)
            .toLocaleString();

    } catch (error) {

        return String(value);

    }
}


// ============================================================
// MODALS
// ============================================================

function createAdminModals() {

    const container =
        document.getElementById(
            "modalContainer"
        );

    if (!container) {
        return;
    }


    container.innerHTML = `

        <!-- ================= USER MODAL ================= -->

        <div id="userModal"
             class="admin-modal">

            <div class="admin-modal-box">

                <div class="admin-modal-header">

                    <h2 id="userModalTitle">
                        Add User
                    </h2>

                    <button
                        type="button"
                        class="modal-close"
                        onclick="closeModal('userModal')">

                        <i class="bi bi-x-lg"></i>

                    </button>

                </div>


                <form
                    id="userForm"
                    onsubmit="
                        event.preventDefault();
                        createUser();
                    ">

                    <input
                        type="hidden"
                        id="editUserId">


                    <div class="form-grid">

                        <div class="form-group">

                            <label>
                                Username *
                            </label>

                            <input
                                type="text"
                                id="newUsername"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Full Name *
                            </label>

                            <input
                                type="text"
                                id="newFullName"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Email *
                            </label>

                            <input
                                type="email"
                                id="newEmail"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Phone *
                            </label>

                            <input
                                type="text"
                                id="newPhone"
                                maxlength="10"
                                minlength="10"
                                inputmode="numeric"
                                pattern="[0-9]{10}"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Role *
                            </label>

                            <select
                                id="newRole"
                                onchange="handleUserRoleChange()"
                                required>

                                <option value="">
                                    Select Role
                                </option>

                                <option value="ADMIN">
                                    Admin
                                </option>

                                <option value="WARDEN">
                                    Warden
                                </option>

                                <option value="HOD">
                                    HOD
                                </option>

                                <option value="HOD_ALTERNATE">
                                    HOD Alternate Professor
                                </option>

                                <option value="SECURITY">
                                    Security
                                </option>

                            </select>

                        </div>


                        <div class="form-group">

                            <label>
                                Password
                            </label>

                            <input
                                type="password"
                                id="newPassword"
                                required>

                        </div>


                        <div
                            id="userDepartmentGroup"
                            class="form-group"
                            style="display:none;">

                            <label>
                                Department *
                            </label>

                            <input
                                type="text"
                                id="newDepartment"
                                placeholder="Example: CSE">

                            <small>
                                Required for HOD and HOD Alternate Professor.
                            </small>

                        </div>


                        <div
                            id="userHostelBlockGroup"
                            class="form-group"
                            style="display:none;">

                            <label>
                                Hostel Block *
                            </label>

                            <input
                                type="text"
                                id="newHostelBlock"
                                placeholder="Example: A Block">

                        </div>


                        <div
                            id="userAvailabilityGroup"
                            class="form-group"
                            style="display:none;">

                            <label>
                                Available Today
                            </label>

                            <label class="checkbox-label">

                                <input
                                    type="checkbox"
                                    id="newAvailableToday">

                                Available today

                            </label>

                            <small>
                                Staff can also update daily availability from their dashboard.
                            </small>

                        </div>

                    </div>


                    <div class="modal-actions">

                        <button
                            type="button"
                            class="secondary-btn"
                            onclick="closeModal('userModal')">

                            Cancel

                        </button>


                        <button
                            type="submit"
                            class="primary-btn">

                            <i class="bi bi-check-lg"></i>
                            Save User

                        </button>

                    </div>

                </form>

            </div>

        </div>


        <!-- ================= STUDENT MODAL ================= -->

        <div id="studentModal"
             class="admin-modal">

            <div class="admin-modal-box student-modal-box">

                <div class="admin-modal-header">

                    <h2 id="studentModalTitle">
                        Add Student
                    </h2>

                    <button
                        type="button"
                        class="modal-close"
                        onclick="closeModal('studentModal')">

                        <i class="bi bi-x-lg"></i>

                    </button>

                </div>


                <form
                    id="studentForm"
                    onsubmit="
                        event.preventDefault();
                        createStudent();
                    ">

                    <input
                        type="hidden"
                        id="studentEditId">


                    <div class="form-grid">

                        <div class="form-group">

                            <label>
                                Username *
                            </label>

                            <input
                                type="text"
                                id="studentUsername"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Full Name *
                            </label>

                            <input
                                type="text"
                                id="studentFullName"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Email *
                            </label>

                            <input
                                type="email"
                                id="studentEmail"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Student Phone *
                            </label>

                            <input
                                type="text"
                                id="studentPhone"
                                maxlength="10"
                                minlength="10"
                                inputmode="numeric"
                                pattern="[0-9]{10}"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Password *
                            </label>

                            <input
                                type="password"
                                id="studentPassword"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                USN *
                            </label>

                            <input
                                type="text"
                                id="studentUsn"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Department *
                            </label>

                            <input
                                type="text"
                                id="studentDepartment"
                                placeholder="Example: CSE"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Semester *
                            </label>

                            <input
                                type="text"
                                id="studentSemester"
                                placeholder="Example: 5"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Parent Name *
                            </label>

                            <input
                                type="text"
                                id="studentParentName"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Relationship *
                            </label>

                            <select
                                id="studentRelationship"
                                required>

                                <option value="">
                                    Select Relationship
                                </option>

                                <option value="Father">
                                    Father
                                </option>

                                <option value="Mother">
                                    Mother
                                </option>

                                <option value="Guardian">
                                    Guardian
                                </option>

                            </select>

                        </div>


                        <div class="form-group">

                            <label>
                                Parent Phone *
                            </label>

                            <input
                                type="text"
                                id="studentParentPhone"
                                maxlength="10"
                                minlength="10"
                                inputmode="numeric"
                                pattern="[0-9]{10}"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Parent Email *
                            </label>

                            <input
                                type="email"
                                id="studentParentEmail"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Hostel Block *
                            </label>

                            <input
                                type="text"
                                id="studentHostelBlock"
                                required>

                        </div>


                        <div class="form-group">

                            <label>
                                Room Number *
                            </label>

                            <input
                                type="text"
                                id="studentRoomNumber"
                                required>

                        </div>


                        <!-- ================= STUDENT PHOTO ================= -->

                        <div class="form-group">

                            <label>
                                Student Photo
                                <span style="color:red;">*</span>
                            </label>

                            <input
                                type="file"
                                id="studentPhoto"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                required>

                            <small>
                                Student photo is required.
                            </small>

                        </div>

                    </div>


                    <div class="modal-actions">

                        <button
                            type="button"
                            class="secondary-btn"
                            onclick="closeModal('studentModal')">

                            Cancel

                        </button>


                        <button
                            type="submit"
                            class="primary-btn">

                            <i class="bi bi-check-lg"></i>
                            Save Student

                        </button>

                    </div>

                </form>

            </div>

        </div>


        <!-- ================= PHOTO MODAL ================= -->

        <div id="studentPhotoModal"
             class="photo-modal">

            <div class="photo-preview-container">

                <button
                    type="button"
                    class="secondary-btn"
                    onclick="closeStudentPhoto()">

                    <i class="bi bi-arrow-left"></i>
                    Back

                </button>


                <div
                    class="student-large-photo-container">

                    <img
                        id="largeStudentPhoto"
                        class="large-student-photo"
                        alt="Student Photo">

                </div>


                <h3
                    id="largeStudentName"
                    class="photo-student-name">
                </h3>

            </div>

        </div>

    `;


    addModalStyles();

    setupPhoneInput("newPhone");
    setupPhoneInput("studentPhone");
    setupPhoneInput("studentParentPhone");
}


// ============================================================
// MODAL STYLES
// ============================================================

function addModalStyles() {

    if (
        document.getElementById(
            "smartExitAdminModalStyles"
        )
    ) {
        return;
    }


    const style =
        document.createElement("style");

    style.id =
        "smartExitAdminModalStyles";


    style.textContent = `

        .admin-modal {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.55);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 9998;
            padding: 20px;
        }

        .admin-modal.show {
            display: flex;
        }

        .admin-modal-box {
            width: 100%;
            max-width: 850px;
            max-height: 90vh;
            overflow-y: auto;
            background: white;
            border-radius: 14px;
            box-shadow: 0 15px 50px rgba(0,0,0,0.25);
        }

        .student-modal-box {
            max-width: 950px;
        }

        .admin-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px 24px;
            border-bottom: 1px solid #e5e7eb;
            position: sticky;
            top: 0;
            background: white;
            z-index: 2;
        }

        .admin-modal-header h2 {
            margin: 0;
            font-size: 20px;
            color: #111827;
        }

        .modal-close {
            border: none;
            background: transparent;
            color: #6b7280;
            font-size: 18px;
            cursor: pointer;
        }

        .modal-close:hover {
            color: #c62828;
        }

        .admin-modal-box form {
            padding: 24px;
        }

        .form-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
        }

        .form-group {
            display: flex;
            flex-direction: column;
        }

        .form-group label {
            font-size: 13px;
            font-weight: 700;
            color: #374151;
            margin-bottom: 7px;
        }

        .form-group input,
        .form-group select {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #d1d5db;
            border-radius: 7px;
            outline: none;
            font-size: 13px;
            background: white;
        }

        .form-group input:focus,
        .form-group select:focus {
            border-color: #3157a5;
            box-shadow: 0 0 0 3px rgba(49,87,165,0.10);
        }

        .form-group input:disabled {
            background: #f3f4f6;
            color: #6b7280;
        }

        .form-group small {
            margin-top: 5px;
            color: #6b7280;
            font-size: 11px;
        }

        .checkbox-label {
            display: flex !important;
            flex-direction: row !important;
            align-items: center;
            gap: 8px;
            font-weight: 500 !important;
        }

        .checkbox-label input {
            width: auto !important;
        }

        .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 25px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
        }

        .secondary-btn {
            border: 1px solid #d1d5db;
            background: white;
            color: #374151;
            padding: 10px 17px;
            border-radius: 7px;
            cursor: pointer;
            font-size: 13px;
            font-weight: 600;
        }

        .secondary-btn:hover {
            background: #f3f4f6;
        }

        .photo-modal {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.78);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            padding: 20px;
        }

        .photo-preview-container {
            background: white;
            border-radius: 14px;
            padding: 25px;
            max-width: 450px;
            width: 100%;
            text-align: center;
        }

        .student-large-photo-container {
            display: flex;
            justify-content: center;
            align-items: center;
            margin-top: 20px;
        }

        .large-student-photo {
            width: 300px;
            height: 300px;
            max-width: 100%;
            border-radius: 50%;
            object-fit: cover;
            border: 4px solid #e5e7eb;
        }

        .photo-student-name {
            margin: 15px 0 0;
            color: #111827;
        }

        /* ====================================================
           STUDENT PROFILE ICON
           Used only when no photo is available.
           No default image is used.
           ==================================================== */

        .student-profile-icon {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #e9ecef;
            color: #6c757d;
            font-size: 32px;
        }

        @media (max-width: 700px) {

            .form-grid {
                grid-template-columns: 1fr;
            }

            .admin-modal {
                padding: 10px;
            }

            .admin-modal-box {
                max-height: 95vh;
            }

            .large-student-photo {
                width: 240px;
                height: 240px;
            }

        }

    `;


    document.head.appendChild(style);
}


// ============================================================
// SHOW MODAL
// ============================================================

function showModal(id) {

    const modal =
        document.getElementById(id);

    if (!modal) {
        return;
    }

    modal.style.display = "flex";

    modal.classList.add("show");
}


// ============================================================
// CLOSE MODAL
// ============================================================

function closeModal(id) {

    const modal =
        document.getElementById(id);

    if (!modal) {
        return;
    }

    modal.style.display = "none";

    modal.classList.remove("show");
}


// ============================================================
// LOGOUT
// ============================================================

async function logout() {

    const confirmed =
        await showConfirmModal(
            "Are you sure you want to logout?"
        );

    if (!confirmed) {
        return;
    }


    try {

        await fetch(
            "/api/auth/logout",
            {
                method: "POST"
            }
        );

    } catch (error) {

        console.error(
            "Logout error:",
            error
        );
    }


    localStorage.clear();

    sessionStorage.clear();

    window.location.href =
        "/";
}


// ============================================================
// CUSTOM CONFIRM MODAL
// ============================================================

function showConfirmModal(message) {

    return new Promise(function (resolve) {

        const overlay =
            document.createElement("div");

        overlay.className =
            "confirm-modal-overlay";

        overlay.innerHTML = `

            <div class="confirm-modal">

                <div class="confirm-modal-icon">
                    <i class="bi bi-question-circle"></i>
                </div>

                <h3>
                    Confirm
                </h3>

                <p>
                    ${escapeHtml(message)}
                </p>

                <div class="confirm-modal-buttons">

                    <button
                        type="button"
                        class="confirm-cancel-btn"
                        id="confirmCancelBtn">

                        Cancel

                    </button>

                    <button
                        type="button"
                        class="confirm-ok-btn"
                        id="confirmOkBtn">

                        OK

                    </button>

                </div>

            </div>

        `;

        document.body.appendChild(
            overlay
        );


        document.getElementById(
            "confirmCancelBtn"
        ).addEventListener(
            "click",
            function () {

                overlay.remove();

                resolve(false);

            }
        );


        document.getElementById(
            "confirmOkBtn"
        ).addEventListener(
            "click",
            function () {

                overlay.remove();

                resolve(true);

            }
        );

    });
}


// ============================================================
// CUSTOM INFORMATION MODAL
// ============================================================

function showInfoModal(message) {

    const overlay =
        document.createElement("div");

    overlay.className =
        "confirm-modal-overlay";

    overlay.innerHTML = `

        <div class="confirm-modal">

            <div class="confirm-modal-icon">
                <i class="bi bi-info-circle"></i>
            </div>

            <h3>
                Information
            </h3>

            <p>
                ${escapeHtml(message)}
            </p>

            <div class="confirm-modal-buttons">

                <button
                    type="button"
                    class="confirm-ok-btn"
                    id="infoOkBtn">

                    OK

                </button>

            </div>

        </div>

    `;

    document.body.appendChild(
        overlay
    );


    document.getElementById(
        "infoOkBtn"
    ).addEventListener(
        "click",
        function () {

            overlay.remove();

        }
    );
}


// ============================================================
// GET INPUT
// ============================================================

function getInputValue(id) {

    const element =
        document.getElementById(id);

    if (!element) {
        return "";
    }

    return element.value.trim();
}


// ============================================================
// SET INPUT
// ============================================================

function setInputValue(id, value) {

    const element =
        document.getElementById(id);

    if (element) {

        element.value =
            value == null
                ? ""
                : value;

    }
}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ============================================================
// ESCAPE JAVASCRIPT STRING
// ============================================================

function escapeJs(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\r/g, "\\r")
        .replace(/\n/g, "\\n");
}


// ============================================================
// MESSAGE
// ============================================================

function showMessage(message, type) {

    let container =
        document.getElementById(
            "adminMessageContainer"
        );


    if (!container) {

        container =
            document.createElement("div");

        container.id =
            "adminMessageContainer";

        container.style.position =
            "fixed";

        container.style.top =
            "20px";

        container.style.right =
            "20px";

        container.style.zIndex =
            "11000";

        container.style.width =
             "min(350px, calc(100vw - 40px))";

        document.body.appendChild(
            container
        );
    }


    const alert =
        document.createElement("div");

    let background = "#3157a5";

    if (type === "success") {
        background = "#198754";
    }

    if (type === "danger") {
        background = "#c62828";
    }

    if (type === "warning") {
        background = "#b76b00";
    }


    alert.style.background =
        background;

    alert.style.color =
        "white";

    alert.style.padding =
        "13px 16px";

    alert.style.borderRadius =
        "8px";

    alert.style.marginBottom =
        "10px";

    alert.style.boxShadow =
        "0 5px 18px rgba(0,0,0,0.18)";

    alert.style.fontSize =
        "13px";

    alert.textContent =
        message;


    container.appendChild(
        alert
    );


    setTimeout(function () {

        alert.remove();

    }, 4000);
}