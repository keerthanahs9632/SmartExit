// SmartExit Warden Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'WARDEN') {
        window.location.href = 'index.html';
        return;
    }

    const fullName = localStorage.getItem('fullName');
    document.getElementById('userName').textContent = fullName || 'Warden';

    loadDashboardStats();
});

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    
    const sectionMap = {
        'dashboard': 'dashboardSection',
        'pending': 'pendingSection',
        'all': 'allSection'
    };
    
    document.getElementById(sectionMap[section]).style.display = 'block';

    if (event && event.target) {
        event.target.classList.add('active');
    }
    
    const titleMap = {
        'dashboard': 'Dashboard',
        'pending': 'Pending Requests',
        'all': 'All Requests'
    };

    document.getElementById('pageTitle').textContent = titleMap[section];
    
    switch(section) {
        case 'dashboard':
            loadDashboardStats();
            break;

        case 'pending':
            loadPendingLeaves();
            break;

        case 'all':
            loadAllLeaves();
            break;
    }
}

async function loadDashboardStats() {
    try {
        const response = await fetch('/api/warden/dashboard/stats');
        const stats = await response.json();
        
        document.getElementById('pendingCount').textContent = stats.pending || 0;
        document.getElementById('approvedCount').textContent = stats.approved || 0;
        document.getElementById('rejectedCount').textContent = stats.rejected || 0;

    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadPendingLeaves() {
    try {
        const response = await fetch('/api/warden/leaves/pending');
        const data = await response.json();
        const leaves = data.data || [];
        
        const tbody = document.querySelector('#pendingTable tbody');
        tbody.innerHTML = '';
        
        if (leaves.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center;">
                        No pending requests
                    </td>
                </tr>
            `;
            return;
        }
        
        leaves.forEach(leave => {

            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${leave.student.user.fullName}</td>
                <td>${leave.student.usn}</td>
                <td>${leave.leaveType}</td>
                <td>${leave.exitDate}</td>
                <td>${leave.returnDate}</td>
                <td>${formatDate(leave.createdAt)}</td>

                <td>

                    <button
                        class="btn btn-sm btn-info"
                        onclick="viewLeave(${leave.id})">
                        <i class="bi bi-eye"></i> View
                    </button>

                    <button
                        class="btn btn-sm btn-success"
                        onclick="approveLeave(${leave.id})">
                        <i class="bi bi-check"></i> Approve
                    </button>

                    <button
                        class="btn btn-sm btn-danger"
                        onclick="rejectLeave(${leave.id})">
                        <i class="bi bi-x"></i> Reject
                    </button>

                </td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error loading pending leaves:', error);
    }
}

async function loadAllLeaves() {
    try {
        const response = await fetch('/api/warden/leaves');
        const data = await response.json();
        const leaves = data.data || [];
        
        const tbody = document.querySelector('#allTable tbody');
        tbody.innerHTML = '';
        
        leaves.forEach(leave => {

            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${leave.student.user.fullName}</td>
                <td>${leave.student.usn}</td>
                <td>${leave.leaveType}</td>
                <td>${leave.exitDate}</td>
                <td>${leave.returnDate}</td>

                <td>
                    <span class="badge badge-${getStatusClass(leave.status)}">
                        ${formatStatus(leave.status)}
                    </span>
                </td>

                <td>
                    <button
                        class="btn btn-sm btn-info"
                        onclick="viewLeave(${leave.id})">
                        <i class="bi bi-eye"></i> View
                    </button>
                </td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error loading all leaves:', error);
    }
}

async function viewLeave(leaveId) {
    try {
        const response = await fetch(`/api/warden/leaves/${leaveId}`);
        const data = await response.json();
        
        if (data.success) {

            const leave = data.data;
            
            const modal = `
                <div class="modal show" id="viewModal">

                    <div class="modal-content">

                        <div class="modal-header">

                            <h3>Leave Request Details</h3>

                            <span
                                class="close"
                                onclick="closeModal('viewModal')">
                                &times;
                            </span>

                        </div>

                        <div style="padding: 20px;">

                            <div style="text-align: center; margin-bottom: 20px;">

                                ${
                                    leave.student.photoPath
                                    ? `<img src="/${leave.student.photoPath}" class="student-photo-large">`
                                    : '<i class="bi bi-person-circle" style="font-size: 100px;"></i>'
                                }

                            </div>
                            
                            <h4>Student Information</h4>

                            <p>
                                <strong>Name:</strong>
                                ${leave.student.user.fullName}
                            </p>

                            <p>
                                <strong>USN:</strong>
                                ${leave.student.usn}
                            </p>

                            <p>
                                <strong>Department:</strong>
                                ${leave.student.department}
                            </p>

                            <p>
                                <strong>Email:</strong>
                                ${leave.student.user.email}
                            </p>

                            <p>
                                <strong>Phone:</strong>
                                ${leave.student.user.phone || 'N/A'}
                            </p>
                            
                            <hr>

                            <h4>Leave Details</h4>

                            <p>
                                <strong>Leave Type:</strong>
                                ${leave.leaveType}
                            </p>

                            <p>
                                <strong>Exit Date:</strong>
                                ${leave.exitDate}
                            </p>

                            <p>
                                <strong>Return Date:</strong>
                                ${leave.returnDate}
                            </p>

                            <p>
                                <strong>Reason:</strong>
                                ${leave.reason}
                            </p>

                            ${
                                leave.destination
                                ? `<p><strong>Destination:</strong> ${leave.destination}</p>`
                                : ''
                            }

                            <p>
                                <strong>Applied On:</strong>
                                ${formatDateTime(leave.createdAt)}
                            </p>
                            
                            <hr>

                            <h4>Parent/Guardian Contact</h4>

                            <p>
                                <strong>Name:</strong>
                                ${leave.student.parentName}
                            </p>

                            <p>
                                <strong>Relationship:</strong>
                                ${leave.student.relationship}
                            </p>

                            <p>
                                <strong>Phone:</strong>
                                ${leave.student.parentPhone}
                            </p>

                            ${
                                leave.student.parentEmail
                                ? `<p><strong>Email:</strong> ${leave.student.parentEmail}</p>`
                                : ''
                            }

                        </div>

                    </div>

                </div>
            `;
            
            document.getElementById('modalContainer').innerHTML = modal;
        }

    } catch (error) {
        console.error('Error viewing leave:', error);
    }
}


// ============================================================
// APPROVE LEAVE
// ============================================================

function approveLeave(leaveId) {

    showRemarksModal(
        'Enter approval remarks (optional):',
        false,
        function(remarks) {

            submitApproval(leaveId, remarks);

        }
    );
}

async function submitApproval(leaveId, remarks) {

    try {

        const response = await fetch(
            `/api/warden/leaves/${leaveId}/approve`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    remarks: remarks || 'Approved'
                })
            }
        );

        const result = await response.json();

        if (result.success) {

            showMessage(
                'Leave approved successfully!',
                'success'
            );

            loadPendingLeaves();
            loadDashboardStats();

        } else {

            showMessage(
                result.message || 'Unable to approve leave.',
                'error'
            );

        }

    } catch (error) {

        console.error('Error approving leave:', error);

        showMessage(
            'Error approving leave',
            'error'
        );
    }
}


// ============================================================
// REJECT LEAVE
// ============================================================

function rejectLeave(leaveId) {

    showRemarksModal(
        'Enter rejection reason (required):',
        true,
        function(remarks) {

            if (!remarks || remarks.trim() === '') {

                showMessage(
                    'Rejection reason is required',
                    'error'
                );

                return;
            }

            submitRejection(leaveId, remarks);

        }
    );
}

async function submitRejection(leaveId, remarks) {

    try {

        const response = await fetch(
            `/api/warden/leaves/${leaveId}/reject`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    remarks: remarks
                })
            }
        );

        const result = await response.json();

        if (result.success) {

            showMessage(
                'Leave rejected',
                'success'
            );

            loadPendingLeaves();
            loadDashboardStats();

        } else {

            showMessage(
                result.message || 'Unable to reject leave.',
                'error'
            );

        }

    } catch (error) {

        console.error('Error rejecting leave:', error);

        showMessage(
            'Error rejecting leave',
            'error'
        );
    }
}


// ============================================================
// CUSTOM REMARKS MODAL
// ============================================================

function showRemarksModal(title, required, callback) {

    const existingModal =
        document.getElementById('smartExitRemarksModal');

    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');

    modal.id = 'smartExitRemarksModal';
    modal.className = 'confirm-modal-overlay';

    modal.innerHTML = `

        <div class="confirm-modal">

            <div class="confirm-modal-icon">
                <i class="bi bi-chat-left-text"></i>
            </div>

            <h3>
                ${required ? 'Rejection Reason' : 'Approval Remarks'}
            </h3>

            <p>
                ${title}
            </p>

            <textarea
                id="approvalRemarksInput"
                class="form-control"
                rows="4"
                placeholder="${required ? 'Enter rejection reason' : 'Enter remarks (optional)'}"
                style="
                    width: 100%;
                    margin-bottom: 20px;
                    resize: vertical;
                    padding: 10px;
                    border: 1px solid #ced4da;
                    border-radius: 6px;
                "
            ></textarea>

            <div class="confirm-modal-buttons">

                <button
                    type="button"
                    class="confirm-cancel-btn"
                    onclick="closeRemarksModal()">
                    Cancel
                </button>

                <button
                    type="button"
                    class="confirm-ok-btn"
                    onclick="submitRemarks()">
                    Confirm
                </button>

            </div>

        </div>

    `;

    document.body.appendChild(modal);

    window.remarksCallback = callback;
    window.remarksRequired = required;

    setTimeout(function() {

        const input =
            document.getElementById('approvalRemarksInput');

        if (input) {
            input.focus();
        }

    }, 100);
}


// ============================================================
// SUBMIT REMARKS FROM CUSTOM MODAL
// ============================================================

function submitRemarks() {

    const input =
        document.getElementById('approvalRemarksInput');

    const remarks =
        input ? input.value.trim() : '';

    if (window.remarksRequired && remarks === '') {

        showMessage(
            'Rejection reason is required',
            'error'
        );

        return;
    }

    if (typeof window.remarksCallback === 'function') {

        const callback = window.remarksCallback;

        closeRemarksModal();

        callback(remarks);

    } else {

        closeRemarksModal();

    }
}


// ============================================================
// CLOSE REMARKS MODAL
// ============================================================

function closeRemarksModal() {

    const modal =
        document.getElementById('smartExitRemarksModal');

    if (modal) {
        modal.remove();
    }

    window.remarksCallback = null;
    window.remarksRequired = false;
}


// ============================================================
// CUSTOM MESSAGE MODAL
// ============================================================

function showMessage(message, type = 'info') {

    const existingModal =
        document.getElementById('smartExitMessageModal');

    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');

    modal.id = 'smartExitMessageModal';
    modal.className = 'confirm-modal-overlay';

    let icon = 'bi-info-circle';

    if (type === 'success') {
        icon = 'bi-check-circle';
    } else if (type === 'error') {
        icon = 'bi-exclamation-circle';
    }

    modal.innerHTML = `

        <div class="confirm-modal">

            <div class="confirm-modal-icon">

                <i class="bi ${icon}"></i>

            </div>

            <h3>SmartExit</h3>

            <p>${message}</p>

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


// ============================================================
// CLOSE MESSAGE MODAL
// ============================================================

function closeMessage() {

    const modal =
        document.getElementById('smartExitMessageModal');

    if (modal) {
        modal.remove();
    }
}


// ============================================================
// CLOSE NORMAL MODAL
// ============================================================

function closeModal(modalId) {

    const modal =
        document.getElementById(modalId);

    if (modal) {
        modal.remove();
    }
}


// ============================================================
// STATUS
// ============================================================

function getStatusClass(status) {

    const map = {
        'PENDING_WARDEN': 'pending',
        'PENDING_HOD': 'pending',
        'WARDEN_APPROVED': 'approved',
        'HOD_APPROVED': 'approved',
        'WARDEN_REJECTED': 'rejected',
        'HOD_REJECTED': 'rejected',
        'EXITED': 'exited',
        'RETURNED': 'returned'
    };

    return map[status] || 'pending';
}

function formatStatus(status) {

    return status.replace(/_/g, ' ');
}

function formatDate(dateTime) {

    if (!dateTime) {
        return '';
    }

    return new Date(dateTime).toLocaleDateString();
}

function formatDateTime(dateTime) {

    if (!dateTime) {
        return '';
    }

    return new Date(dateTime).toLocaleString();
}


// ============================================================
// SMARTEXIT CUSTOM CONFIRMATION MODAL
// ============================================================

function showConfirmation(message, callback) {

    const existingModal =
        document.getElementById('smartExitConfirmModal');

    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');

    modal.id = 'smartExitConfirmModal';
    modal.className = 'confirm-modal-overlay';

    modal.innerHTML = `

        <div class="confirm-modal">

            <div class="confirm-modal-icon">
                <i class="bi bi-question-circle"></i>
            </div>

            <h3>Confirm Action</h3>

            <p>${message}</p>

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

    window.confirmCallback = callback;
}

function confirmAction() {

    if (typeof window.confirmCallback === 'function') {
        window.confirmCallback();
    }

    closeConfirmation();
}

function closeConfirmation() {

    const modal =
        document.getElementById('smartExitConfirmModal');

    if (modal) {
        modal.remove();
    }

    window.confirmCallback = null;
}


// ============================================================
// LOGOUT
// ============================================================

function logout() {

    showConfirmation(
        'Are you sure you want to logout?',
        function() {

            localStorage.clear();
            window.location.href = '/';

        }
    );
}