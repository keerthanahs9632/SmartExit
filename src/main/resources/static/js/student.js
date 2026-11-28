// SmartExit Student Dashboard JavaScript

let studentProfile = null;


// ================================
// PAGE LOAD
// ================================

document.addEventListener('DOMContentLoaded', function() {

    const userRole = localStorage.getItem('userRole');

    if (userRole !== 'STUDENT') {
        window.location.href = 'index.html';
        return;
    }

    const fullName = localStorage.getItem('fullName');

    document.getElementById('userName').textContent =
        fullName || 'Student';

    loadProfile();
    loadDashboardStats();
    loadNotificationCount();

    const today = new Date().toISOString().split('T')[0];

    const exitDateInput =
        document.getElementById('exitDate');

    if (exitDateInput) {
        exitDateInput.setAttribute('min', today);
    }

    if (exitDateInput) {
        exitDateInput.addEventListener(
            'change',
            updateReturnDateMin
        );
    }
});


// ================================
// RETURN DATE MINIMUM
// ================================

function updateReturnDateMin() {

    const exitDate =
        document.getElementById('exitDate').value;

    if (exitDate) {

        const minReturnDate =
            new Date(exitDate);

        minReturnDate.setDate(
            minReturnDate.getDate() + 1
        );

        document.getElementById('returnDate')
            .setAttribute(
                'min',
                minReturnDate
                    .toISOString()
                    .split('T')[0]
            );
    }
}


// ================================
// SECTION NAVIGATION
// ================================

function showSection(section) {

    document.querySelectorAll('.content-section')
        .forEach(s => {
            s.style.display = 'none';
        });

    document.querySelectorAll('.sidebar-menu a')
        .forEach(a => {
            a.classList.remove('active');
        });

    const sectionMap = {

        dashboard: 'dashboardSection',
        profile: 'profileSection',
        apply: 'applySection',
        leaves: 'leavesSection',
        notifications: 'notificationsSection'

    };

    const selectedSection =
        document.getElementById(
            sectionMap[section]
        );

    if (selectedSection) {
        selectedSection.style.display = 'block';
    }

    if (event && event.target) {
        event.target.classList.add('active');
    }

    const titleMap = {

        dashboard: 'Dashboard',
        profile: 'My Profile',
        apply: 'Apply Leave',
        leaves: 'My Leaves',
        notifications: 'Notifications'

    };

    document.getElementById('pageTitle')
        .textContent = titleMap[section];


    switch (section) {

        case 'dashboard':
            loadDashboardStats();
            break;

        case 'profile':
            loadProfile();
            break;

        case 'leaves':
            loadLeaves();
            break;

        case 'notifications':
            loadNotifications();
            break;

    }
}


// ================================
// LOAD PROFILE
// ================================

async function loadProfile() {

    try {

        const response =
            await fetch('/api/student/profile');

        const data =
            await response.json();

        if (data.success) {

            studentProfile = data.data;


            if (studentProfile.photoPath) {

                document.getElementById(
                    'studentPhoto'
                ).src =
                    '/' + studentProfile.photoPath;

                document.getElementById(
                    'studentPhoto'
                ).style.display = 'block';

                document.getElementById(
                    'defaultPhoto'
                ).style.display = 'none';

            } else {

                document.getElementById(
                    'studentPhoto'
                ).style.display = 'none';

                document.getElementById(
                    'defaultPhoto'
                ).style.display = 'block';

            }


            const details = `

                <div style="
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 15px;
                ">

                    <div>
                        <strong>Name:</strong>
                        ${studentProfile.user.fullName}
                    </div>

                    <div>
                        <strong>USN:</strong>
                        ${studentProfile.usn}
                    </div>

                    <div>
                        <strong>Email:</strong>
                        ${studentProfile.user.email}
                    </div>

                    <div>
                        <strong>Phone:</strong>
                        ${studentProfile.user.phone || 'N/A'}
                    </div>

                    <div>
                        <strong>Department:</strong>
                        ${studentProfile.department}
                    </div>

                    <div>
                        <strong>Semester:</strong>
                        ${studentProfile.semester || 'N/A'}
                    </div>

                    <div>
                        <strong>Hostel Block:</strong>
                        ${studentProfile.hostelBlock || 'N/A'}
                    </div>

                    <div>
                        <strong>Room Number:</strong>
                        ${studentProfile.roomNumber || 'N/A'}
                    </div>

                    <div>
                        <strong>Parent Name:</strong>
                        ${studentProfile.parentName}
                    </div>

                    <div>
                        <strong>Relationship:</strong>
                        ${studentProfile.relationship}
                    </div>

                    <div>
                        <strong>Parent Phone:</strong>
                        ${studentProfile.parentPhone}
                    </div>

                    <div>
                        <strong>Parent Email:</strong>
                        ${studentProfile.parentEmail || 'N/A'}
                    </div>

                </div>

            `;

            document.getElementById(
                'profileDetails'
            ).innerHTML = details;

        }

    } catch (error) {

        console.error(
            'Error loading profile:',
            error
        );

    }
}


// ================================
// DASHBOARD STATS
// ================================

async function loadDashboardStats() {

    try {

        const response =
            await fetch(
                '/api/student/dashboard/stats'
            );

        const stats =
            await response.json();

        document.getElementById(
            'pendingCount'
        ).textContent =
            stats.pending || 0;

        document.getElementById(
            'approvedCount'
        ).textContent =
            stats.approved || 0;

        document.getElementById(
            'rejectedCount'
        ).textContent =
            stats.rejected || 0;

        document.getElementById(
            'totalCount'
        ).textContent =
            stats.total || 0;

    } catch (error) {

        console.error(
            'Error loading dashboard stats:',
            error
        );

    }
}


// ================================
// NOTIFICATION COUNT
// ================================

async function loadNotificationCount() {

    try {

        const response =
            await fetch(
                '/api/student/dashboard/stats'
            );

        const stats =
            await response.json();

        const count =
            stats.unreadNotifications || 0;

        const notificationCount =
            document.getElementById(
                'notificationCount'
            );

        notificationCount.textContent = count;

        if (count === 0) {
            notificationCount.style.display = 'none';
        }

    } catch (error) {

        console.error(
            'Error loading notification count:',
            error
        );

    }
}


// ================================
// LEAVE APPLICATION
// ================================

const leaveForm =
    document.getElementById('leaveForm');

if (leaveForm) {

    leaveForm.addEventListener(
        'submit',
        async function(e) {

            /*
             * The required fields in HTML automatically
             * show "Please fill out this field."
             * when Reason or Destination is empty.
             */

            if (!e.target.checkValidity()) {
                return;
            }

            e.preventDefault();


            const formData =
                new FormData(e.target);


            const exitDate =
                new Date(
                    formData.get('exitDate')
                );

            const returnDate =
                new Date(
                    formData.get('returnDate')
                );


            // ================================
            // VALIDATE RETURN DATE
            // ================================

            if (returnDate <= exitDate) {

                showMessage(
                    'Return date must be at least one day after exit date',
                    'error'
                );

                return;
            }


            // ================================
            // LEAVE DATA
            // ================================

            const reason =
                formData.get('reason');

            const destination =
                formData.get('destination');


            const leaveData = {

                leaveType:
                    formData.get('leaveType'),

                exitDate:
                    formData.get('exitDate'),

                returnDate:
                    formData.get('returnDate'),

                reason:
                    reason.trim(),

                destination:
                    destination.trim()

            };


            try {

                const response =
                    await fetch(
                        '/api/student/leave/apply',
                        {
                            method: 'POST',

                            headers: {
                                'Content-Type':
                                    'application/json'
                            },

                            body:
                                JSON.stringify(
                                    leaveData
                                )
                        }
                    );


                const result =
                    await response.json();


                if (result.success) {

                    e.target.reset();

                    showSection('leaves');

                    showMessage(
                        'Leave request submitted successfully!',
                        'success'
                    );

                } else {

                    showMessage(
                        result.message ||
                        'Unable to submit leave request.',
                        'error'
                    );

                }

            } catch (error) {

                console.error(
                    'Error submitting leave:',
                    error
                );

                showMessage(
                    'Failed to submit leave request.',
                    'error'
                );

            }

        }
    );
}


// ================================
// LOAD LEAVES
// ================================

async function loadLeaves() {

    try {

        const response =
            await fetch(
                '/api/student/leaves'
            );

        const data =
            await response.json();

        const leaves =
            data.data || [];

        const tbody =
            document.querySelector(
                '#leavesTable tbody'
            );

        tbody.innerHTML = '';


        if (leaves.length === 0) {

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="6"
                        style="text-align: center;">

                        No leave requests found

                    </td>

                </tr>

            `;

            return;
        }


        leaves.forEach(leave => {

            const tr =
                document.createElement('tr');

            let actionButtons = `

                <button
                    class="btn btn-sm btn-info"
                    onclick="viewLeaveDetails(${leave.id})">

                    <i class="bi bi-eye"></i>
                    View

                </button>

            `;


            // ==========================================
            // CANCEL BUTTON
            // ==========================================

            if (
                leave.status === 'PENDING_WARDEN' ||
                leave.status === 'PENDING_HOD'
            ) {

                actionButtons += `

                    <button
                        class="btn btn-sm btn-danger"
                        onclick="cancelLeave(${leave.id})">

                        <i class="bi bi-x-circle"></i>
                        Cancel

                    </button>

                `;

            }


            // ==========================================
            // DIGITAL SLIP
            // ==========================================

            if (
                leave.status === 'HOD_APPROVED' ||
                leave.status === 'EXITED' ||
                leave.status === 'RETURNED'
            ) {

                actionButtons += `

                    <button
                        class="btn btn-sm btn-success"
                        onclick="viewLeaveSlip(${leave.id})">

                        <i class="bi bi-file-earmark-text"></i>
                        Slip

                    </button>

                `;

            }


            tr.innerHTML = `

                <td>
                    ${leave.leaveType}
                </td>

                <td>
                    ${leave.exitDate}
                </td>

                <td>
                    ${leave.returnDate}
                </td>

                <td>

                    <span class="badge badge-${
                        getStatusClass(
                            leave.status
                        )
                    }">

                        ${formatStatus(
                            leave.status
                        )}

                    </span>

                </td>

                <td>
                    ${formatDate(
                        leave.createdAt
                    )}
                </td>

                <td>

                    ${actionButtons}

                </td>

            `;

            tbody.appendChild(tr);

        });

    } catch (error) {

        console.error(
            'Error loading leaves:',
            error
        );

    }
}


// ================================
// CANCEL LEAVE
// ================================

function cancelLeave(leaveId) {

    showConfirmation(
        'Are you sure you want to cancel this leave request?',
        async function() {

            try {

                const response =
                    await fetch(
                        `/api/student/leaves/${leaveId}/cancel`,
                        {
                            method: 'PUT'
                        }
                    );


                const result =
                    await response.json();


                if (result.success) {

                    showMessage(
                        'Leave request cancelled successfully.',
                        'success'
                    );

                    loadLeaves();
                    loadDashboardStats();

                } else {

                    showMessage(
                        result.message ||
                        'Unable to cancel leave request.',
                        'error'
                    );

                }

            } catch (error) {

                console.error(
                    'Error cancelling leave:',
                    error
                );

                showMessage(
                    'Failed to cancel leave request.',
                    'error'
                );

            }

        }
    );
}


// ================================
// VIEW LEAVE DETAILS
// ================================

async function viewLeaveDetails(leaveId) {

    try {

        const response =
            await fetch(
                `/api/student/leaves/${leaveId}`
            );

        const data =
            await response.json();


        if (data.success) {

            const leave =
                data.data;


            let modalContent = `

                <div
                    class="modal show"
                    id="detailsModal">

                    <div class="modal-content">

                        <div class="modal-header">

                            <h3>
                                Leave Request Details
                            </h3>

                            <span
                                class="close"
                                onclick="closeModal('detailsModal')">

                                &times;

                            </span>

                        </div>


                        <div style="padding: 20px;">

                            <p>
                                <strong>
                                    Leave Type:
                                </strong>

                                ${leave.leaveType}

                            </p>


                            <p>
                                <strong>
                                    Exit Date:
                                </strong>

                                ${leave.exitDate}

                            </p>


                            <p>
                                <strong>
                                    Return Date:
                                </strong>

                                ${leave.returnDate}

                            </p>


                            <p>
                                <strong>
                                    Reason:
                                </strong>

                                ${leave.reason}

                            </p>


                            ${
                                leave.destination
                                    ?

                                    `

                                    <p>
                                        <strong>
                                            Destination:
                                        </strong>

                                        ${leave.destination}

                                    </p>

                                    `

                                    :

                                    ''
                            }


                            <p>

                                <strong>
                                    Status:
                                </strong>

                                <span
                                    class="badge badge-${getStatusClass(
                                        leave.status
                                    )}">

                                    ${formatStatus(
                                        leave.status
                                    )}

                                </span>

                            </p>


                            <p>

                                <strong>
                                    Applied On:
                                </strong>

                                ${formatDateTime(
                                    leave.createdAt
                                )}

                            </p>


                            ${
                                leave.wardenId
                                    ?

                                    `

                                    <hr>

                                    <h4>
                                        Warden Review
                                    </h4>

                                    <p>

                                        <strong>
                                            Status:
                                        </strong>

                                        ${
                                            leave.status.includes(
                                                'REJECTED'
                                            )
                                                ?
                                                'Rejected'
                                                :
                                                'Approved'
                                        }

                                    </p>

                                    <p>

                                        <strong>
                                            Date:
                                        </strong>

                                        ${formatDateTime(
                                            leave.wardenApprovalDate
                                        )}

                                    </p>

                                    ${
                                        leave.wardenRemarks
                                            ?

                                            `

                                            <p>

                                                <strong>
                                                    Remarks:
                                                </strong>

                                                ${leave.wardenRemarks}

                                            </p>

                                            `

                                            :
                                            ''
                                    }

                                    `

                                    :
                                    ''
                            }


                            ${
                                leave.hodId
                                    ?

                                    `

                                    <hr>

                                    <h4>
                                        HOD Review
                                    </h4>

                                    <p>

                                        <strong>
                                            Status:
                                        </strong>

                                        ${
                                            leave.status ===
                                            'HOD_REJECTED'
                                                ?
                                                'Rejected'
                                                :
                                                'Approved'
                                        }

                                    </p>


                                    <p>

                                        <strong>
                                            Date:
                                        </strong>

                                        ${formatDateTime(
                                            leave.hodApprovalDate
                                        )}

                                    </p>


                                    ${
                                        leave.hodRemarks
                                            ?

                                            `

                                            <p>

                                                <strong>
                                                    Remarks:
                                                </strong>

                                                ${leave.hodRemarks}

                                            </p>

                                            `
                                            :
                                            ''
                                    }

                                    `

                                    :
                                    ''
                            }


                            ${
                                leave.status === 'CANCELLED'

                                    ?

                                    `

                                    <hr>

                                    <p style="
                                        color: #dc3545;
                                        font-weight: 600;
                                    ">

                                        <i class="bi bi-x-circle"></i>

                                        This leave request was cancelled by you.

                                    </p>

                                    `

                                    :
                                    ''
                            }

                        </div>

                    </div>

                </div>

            `;


            document.getElementById(
                'modalContainer'
            ).innerHTML =
                modalContent;

        }

    } catch (error) {

        console.error(
            'Error loading leave details:',
            error
        );

    }
}


// ================================
// VIEW DIGITAL LEAVE SLIP
// ================================

async function viewLeaveSlip(leaveId) {

    try {

        const response =
            await fetch(
                `/api/student/leaves/${leaveId}`
            );

        const data =
            await response.json();


        if (data.success) {

            const leave =
                data.data;


            let qrSection = '';


            if (leave.qrCode) {

                const qrToken =
                    leave.qrToken || 'N/A';


                qrSection = `

                    <div style="
                        text-align: center;
                        margin-top: 25px;
                        padding-top: 25px;
                        border-top: 2px solid #ddd;
                    ">

                        <h4>
                            QR Code for Gate Verification
                        </h4>


                        <div style="
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            margin: 20px auto;
                            padding: 15px;
                            background: white;
                        ">

                            <img
                                src="data:image/png;base64,${leave.qrCode}"
                                alt="SmartExit QR Code"
                                style="
                                    width: 400px;
                                    height: 400px;
                                    max-width: 100%;
                                    display: block;
                                    background: white;
                                    padding: 10px;
                                    image-rendering: pixelated;
                                    object-fit: contain;
                                "
                            >

                        </div>


                        <div style="
                            margin: 15px auto;
                            max-width: 400px;
                            padding: 15px;
                            border: 1px solid #ccc;
                            border-radius: 8px;
                            background: #f8f9fa;
                        ">

                            <div style="
                                font-size: 14px;
                                color: #666;
                                margin-bottom: 5px;
                            ">

                                QR Verification Token

                            </div>


                            <div style="
                                font-size: 26px;
                                font-weight: bold;
                                letter-spacing: 4px;
                                color: #0d6efd;
                                word-break: break-all;
                            ">

                                ${qrToken}

                            </div>

                        </div>


                        <p style="
                            font-size: 12px;
                            color: #666;
                            margin-top: 10px;
                        ">

                            Show this QR code at the gate
                            for exit/return.

                        </p>


                        <p style="
                            font-size: 12px;
                            color: #777;
                        ">

                            If the camera cannot scan the QR,
                            the Security staff can enter the
                            token manually.

                        </p>

                    </div>

                `;

            } else {

                qrSection = `

                    <div style="
                        text-align: center;
                        margin-top: 25px;
                        padding-top: 25px;
                        border-top: 2px solid #ddd;
                    ">

                        <h4>
                            QR Code for Gate Verification
                        </h4>

                        <p style="
                            color: #dc3545;
                        ">

                            QR code has not been generated yet.

                        </p>

                    </div>

                `;

            }


            const modalContent = `

                <div
                    class="modal show"
                    id="slipModal">

                    <div
                        class="modal-content"
                        style="max-width: 900px;">

                        <div class="modal-header">

                            <h3>
                                Digital Leave Slip
                            </h3>


                            <span
                                class="close"
                                onclick="closeModal('slipModal')">

                                &times;

                            </span>

                        </div>


                        <div class="leave-slip">

                            <div class="leave-slip-header">

                                <h2>
                                    SmartExit
                                </h2>

                                <h3>
                                    Digital Hostel Leave Pass
                                </h3>

                                <p>
                                    PES Institute of Technology
                                    and Management, Shivamogga
                                </p>

                                <p>
                                    Pass ID: #${leave.id}
                                </p>

                            </div>


                            <div style="
                                text-align: center;
                                margin: 20px 0;
                            ">

                                ${
                                    studentProfile &&
                                    studentProfile.photoPath

                                        ?

                                        `

                                        <img
                                            src="/${studentProfile.photoPath}"
                                            class="student-photo-large"
                                            alt="Student Photo"
                                        >

                                        `

                                        :

                                        `

                                        <i
                                            class="bi bi-person-circle"
                                            style="font-size: 100px;">
                                        </i>

                                        `
                                }

                            </div>


                            <div class="leave-slip-content">

                                <div class="leave-slip-row">

                                    <strong>
                                        Student Name:
                                    </strong>

                                    ${leave.student.user.fullName}

                                </div>


                                <div class="leave-slip-row">

                                    <strong>
                                        USN:
                                    </strong>

                                    ${leave.student.usn}

                                </div>


                                <div class="leave-slip-row">

                                    <strong>
                                        Department:
                                    </strong>

                                    ${leave.student.department}

                                </div>


                                <div class="leave-slip-row">

                                    <strong>
                                        Leave Type:
                                    </strong>

                                    ${leave.leaveType}

                                </div>


                                <div class="leave-slip-row">

                                    <strong>
                                        Exit Date:
                                    </strong>

                                    ${leave.exitDate}

                                </div>


                                <div class="leave-slip-row">

                                    <strong>
                                        Return Date:
                                    </strong>

                                    ${leave.returnDate}

                                </div>


                                <div
                                    class="leave-slip-row"
                                    style="
                                        grid-column: 1 / -1;
                                    ">

                                    <strong>
                                        Reason:
                                    </strong>

                                    ${leave.reason}

                                </div>


                                ${
                                    leave.destination

                                        ?

                                        `

                                        <div
                                            class="leave-slip-row"
                                            style="
                                                grid-column: 1 / -1;
                                            ">

                                            <strong>
                                                Destination:
                                            </strong>

                                            ${leave.destination}

                                        </div>

                                        `

                                        :
                                        ''
                                }

                            </div>


                            <div style="
                                margin-top: 20px;
                                padding-top: 20px;
                                border-top: 2px solid #ddd;
                            ">

                                <h4 style="
                                    text-align: center;
                                    margin-bottom: 15px;
                                ">

                                    Approvals

                                </h4>


                                <div class="leave-slip-content">

                                    <div class="leave-slip-row">

                                        <strong>
                                            Warden:
                                        </strong>

                                        Approved

                                    </div>


                                    <div class="leave-slip-row">

                                        <strong>
                                            Date:
                                        </strong>

                                        ${formatDate(
                                            leave.wardenApprovalDate
                                        )}

                                    </div>


                                    <div class="leave-slip-row">

                                        <strong>
                                            HOD:
                                        </strong>

                                        Approved

                                    </div>


                                    <div class="leave-slip-row">

                                        <strong>
                                            Date:
                                        </strong>

                                        ${formatDate(
                                            leave.hodApprovalDate
                                        )}

                                    </div>

                                </div>

                            </div>


                            ${qrSection}

                        </div>


                        <div style="
                            text-align: center;
                            margin-top: 20px;
                        ">

                            <button
                                class="btn btn-primary"
                                onclick="window.print()">

                                <i class="bi bi-printer"></i>

                                Print Leave Slip

                            </button>

                        </div>

                    </div>

                </div>

            `;


            document.getElementById(
                'modalContainer'
            ).innerHTML =
                modalContent;

        }

    } catch (error) {

        console.error(
            'Error loading leave slip:',
            error
        );

    }
}


// ================================
// LOAD NOTIFICATIONS
// ================================

async function loadNotifications() {

    try {

        const response =
            await fetch(
                '/api/student/notifications'
            );

        const notifications =
            await response.json();

        const container =
            document.getElementById(
                'notificationsList'
            );

        container.innerHTML = '';


        if (notifications.length === 0) {

            container.innerHTML = `

                <p style="
                    text-align: center;
                    color: #999;
                ">

                    No notifications

                </p>

            `;

            return;
        }


        notifications.forEach(notification => {

            const div =
                document.createElement('div');

            div.className =
                `alert alert-${
                    notification.type.toLowerCase()
                } ${
                    notification.isRead
                        ? ''
                        : 'unread'
                }`;

            div.style.display = 'block';
            div.style.marginBottom = '10px';


            div.innerHTML = `

                <div style="
                    display: flex;
                    justify-content: space-between;
                ">

                    <div>

                        <strong>
                            ${notification.title}
                        </strong>

                        <p style="
                            margin: 5px 0;
                        ">

                            ${notification.message}

                        </p>

                        <small>

                            ${formatDateTime(
                                notification.createdAt
                            )}

                        </small>

                    </div>


                    ${
                        !notification.isRead

                            ?

                            `

                            <button
                                class="btn btn-sm btn-secondary"
                                onclick="markAsRead(${notification.id})">

                                <i class="bi bi-check"></i>

                            </button>

                            `

                            :

                            ''
                    }

                </div>

            `;

            container.appendChild(div);

        });

    } catch (error) {

        console.error(
            'Error loading notifications:',
            error
        );

    }
}


// ================================
// MARK NOTIFICATION AS READ
// ================================

async function markAsRead(notificationId) {

    try {

        await fetch(
            `/api/student/notifications/${notificationId}/read`,
            {
                method: 'PUT'
            }
        );

        loadNotifications();
        loadNotificationCount();

    } catch (error) {

        console.error(
            'Error marking notification as read:',
            error
        );

    }
}


// ================================
// MARK ALL NOTIFICATIONS READ
// ================================

async function markAllRead() {

    try {

        await fetch(
            '/api/student/notifications/mark-all-read',
            {
                method: 'PUT'
            }
        );

        loadNotifications();
        loadNotificationCount();

    } catch (error) {

        console.error(
            'Error marking all notifications as read:',
            error
        );

    }
}


// ================================
// CLOSE MODAL
// ================================

function closeModal(modalId) {

    const modal =
        document.getElementById(modalId);

    if (modal) {
        modal.remove();
    }
}


// ================================
// STATUS CLASS
// ================================

function getStatusClass(status) {

    const map = {

        'PENDING_WARDEN':
            'pending',

        'PENDING_HOD':
            'pending',

        'WARDEN_APPROVED':
            'approved',

        'HOD_APPROVED':
            'approved',

        'WARDEN_REJECTED':
            'rejected',

        'HOD_REJECTED':
            'rejected',

        'CANCELLED':
            'rejected',

        'EXITED':
            'exited',

        'RETURNED':
            'returned'

    };

    return map[status] || 'pending';
}


// ================================
// FORMAT STATUS
// ================================

function formatStatus(status) {

    if (!status) {
        return '';
    }

    return status.replace(
        /_/g,
        ' '
    );
}


// ================================
// FORMAT DATE
// ================================

function formatDate(dateTime) {

    if (!dateTime) {
        return '';
    }

    return new Date(
        dateTime
    ).toLocaleDateString();
}


// ================================
// FORMAT DATE/TIME
// ================================

function formatDateTime(dateTime) {

    if (!dateTime) {
        return '';
    }

    return new Date(
        dateTime
    ).toLocaleString();
}


// ================================
// CUSTOM MESSAGE MODAL
// ================================

function showMessage(
    message,
    type = 'info'
) {

    const existingModal =
        document.getElementById(
            'smartExitMessageModal'
        );

    if (existingModal) {
        existingModal.remove();
    }


    const modal =
        document.createElement('div');

    modal.id =
        'smartExitMessageModal';

    modal.className =
        'confirm-modal-overlay';


    let icon =
        'bi-info-circle';

    let iconColor =
        'var(--pes-blue)';


    if (type === 'success') {

        icon =
            'bi-check-circle';

        iconColor =
            '#198754';

    }

    else if (type === 'error') {

        icon =
            'bi-x-circle';

        iconColor =
            '#dc3545';

    }


    modal.innerHTML = `

        <div class="confirm-modal">

            <div
                class="confirm-modal-icon"
                style="color: ${iconColor};">

                <i class="bi ${icon}"></i>

            </div>


            <h3>
                SmartExit
            </h3>


            <p>
                ${message}
            </p>


            <div class="confirm-modal-buttons">

                <button
                    type="button"
                    class="confirm-ok-btn"
                    onclick="closeMessage()">

                    OK

                </button>

            </div>

        </div>

    `;


    document.body.appendChild(modal);
}


// ================================
// CLOSE MESSAGE
// ================================

function closeMessage() {

    const modal =
        document.getElementById(
            'smartExitMessageModal'
        );

    if (modal) {
        modal.remove();
    }
}


// ================================
// CUSTOM CONFIRMATION MODAL
// ================================

function showConfirmation(
    message,
    callback
) {

    const existingModal =
        document.getElementById(
            'smartExitConfirmModal'
        );

    if (existingModal) {
        existingModal.remove();
    }


    const modal =
        document.createElement('div');

    modal.id =
        'smartExitConfirmModal';

    modal.className =
        'confirm-modal-overlay';


    modal.innerHTML = `

        <div class="confirm-modal">

            <div class="confirm-modal-icon">

                <i class="bi bi-question-circle"></i>

            </div>


            <h3>
                Confirm Action
            </h3>


            <p>
                ${message}
            </p>


            <div class="confirm-modal-buttons">

                <button
                    type="button"
                    class="confirm-cancel-btn"
                    onclick="closeConfirmation()">

                    Cancel

                </button>


                <button
                    type="button"
                    class="confirm-ok-btn"
                    onclick="confirmAction()">

                    Confirm

                </button>

            </div>

        </div>

    `;


    document.body.appendChild(modal);

    window.confirmCallback =
        callback;
}


// ================================
// CONFIRM ACTION
// ================================

function confirmAction() {

    if (
        typeof window.confirmCallback ===
        'function'
    ) {

        window.confirmCallback();

    }

    closeConfirmation();
}


// ================================
// CLOSE CONFIRMATION
// ================================

function closeConfirmation() {

    const modal =
        document.getElementById(
            'smartExitConfirmModal'
        );

    if (modal) {
        modal.remove();
    }

    window.confirmCallback =
        null;
}


// ================================
// LOGOUT
// ================================

function logout() {

    showConfirmation(
        'Are you sure you want to logout?',
        function() {

            localStorage.clear();

            window.location.href =
                '/';

        }
    );
}