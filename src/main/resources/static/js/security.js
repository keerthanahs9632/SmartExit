// SmartExit Security Dashboard JavaScript

let currentLeaveData = null;

let qrScanner = null;
let scannerRunning = false;
let scannerProcessing = false;


// ================================
// PAGE LOAD
// ================================

document.addEventListener('DOMContentLoaded', function () {

    const userRole = localStorage.getItem('userRole');

    if (userRole !== 'SECURITY') {
        window.location.href = 'index.html';
        return;
    }

    const fullName = localStorage.getItem('fullName');

    const userNameElement = document.getElementById('userName');

    if (userNameElement) {
        userNameElement.textContent =
            fullName || 'Security';
    }

    loadDashboardStats();

    // Manual QR form
    const qrForm = document.getElementById('qrForm');

    if (qrForm) {

        qrForm.addEventListener('submit', async function (e) {

            e.preventDefault();

            await verifyQrToken();

        });

    }

});


// ================================
// SECTION NAVIGATION
// ================================

function showSection(section) {

    // Hide all sections
    document.querySelectorAll('.content-section')
        .forEach(s => {
            s.style.display = 'none';
        });

    // Remove active class
    document.querySelectorAll('.sidebar-menu a')
        .forEach(a => {
            a.classList.remove('active');
        });

    const sectionMap = {

        dashboard: 'dashboardSection',
        verify: 'verifySection',
        records: 'recordsSection'

    };

    const sectionElement =
        document.getElementById(sectionMap[section]);

    if (sectionElement) {
        sectionElement.style.display = 'block';
    }

    // Active menu item
    if (event && event.target) {
        event.target.classList.add('active');
    }

    const titleMap = {

        dashboard: 'Dashboard',
        verify: 'Verify QR Code',
        records: 'Gate Records'

    };

    const pageTitle =
        document.getElementById('pageTitle');

    if (pageTitle) {
        pageTitle.textContent =
            titleMap[section];
    }

    // Section actions
    switch (section) {

        case 'dashboard':

            stopQrScanner();

            loadDashboardStats();

            break;


        case 'verify':

            const tokenInput =
                document.getElementById('qrToken');

            if (tokenInput) {
                tokenInput.focus();
            }

            const verificationResult =
                document.getElementById('verificationResult');

            if (verificationResult) {
                verificationResult.style.display = 'none';
            }

            break;


        case 'records':

            stopQrScanner();

            loadGateRecords();

            break;

    }

}


// ================================
// DASHBOARD STATS
// ================================

async function loadDashboardStats() {

    try {

        const response =
            await fetch('/api/security/dashboard/stats');

        const stats =
            await response.json();

        const todayExits =
            document.getElementById('todayExits');

        const todayReturns =
            document.getElementById('todayReturns');

        const currentlyOutside =
            document.getElementById('currentlyOutside');

        if (todayExits) {
            todayExits.textContent =
                stats.todayExits || 0;
        }

        if (todayReturns) {
            todayReturns.textContent =
                stats.todayReturns || 0;
        }

        if (currentlyOutside) {
            currentlyOutside.textContent =
                stats.currentlyOutside || 0;
        }

    }

    catch (error) {

        console.error(
            'Error loading stats:',
            error
        );

        showMessage(
            'Error loading dashboard statistics.',
            'error'
        );

    }

}


// ================================
// START QR CAMERA SCANNER
// ================================

async function startQrScanner() {

    if (scannerRunning) {
        return;
    }

    try {

        // Check QR library
        if (typeof Html5Qrcode === 'undefined') {

            showMessage(
                'QR scanner library could not be loaded.',
                'error'
            );

            return;

        }

        const reader =
            document.getElementById('qr-reader');

        if (!reader) {

            showMessage(
                'QR scanner area was not found.',
                'error'
            );

            return;

        }

        reader.style.display = 'block';

        const startButton =
            document.getElementById('startScannerBtn');

        const stopButton =
            document.getElementById('stopScannerBtn');

        if (startButton) {
            startButton.style.display = 'none';
        }

        if (stopButton) {
            stopButton.style.display = 'inline-block';
        }

        // Clear previous scanner
        reader.innerHTML = '';

        qrScanner =
            new Html5Qrcode('qr-reader');

        // Get available cameras
        const cameras =
            await Html5Qrcode.getCameras();

        if (!cameras || cameras.length === 0) {

            throw new Error(
                'No camera found on this device.'
            );

        }

        // Prefer rear/back camera
        let selectedCamera =
            cameras[0];

        for (const camera of cameras) {

            if (
                camera.label &&
                /back|rear|environment/i.test(
                    camera.label
                )
            ) {

                selectedCamera =
                    camera;

                break;

            }

        }

        const cameraConfig = {

            fps: 10,

            qrbox: {
                width: 250,
                height: 250
            }

        };

        await qrScanner.start(

            selectedCamera.id,

            cameraConfig,

            async function (decodedText) {

                // Ignore repeated scans
                if (scannerProcessing) {
                    return;
                }

                scannerProcessing = true;

                console.log(
                    'QR CODE DETECTED:',
                    decodedText
                );

                // Put scanned token into input
                const tokenInput =
                    document.getElementById('qrToken');

                if (tokenInput) {

                    tokenInput.value =
                        decodedText.trim();

                }

                // Stop camera
                await stopQrScanner();

                // Verify automatically
                await verifyQrToken();

                scannerProcessing = false;

            },

            function (errorMessage) {

                // Normal scanning errors are ignored.

            }

        );

        scannerRunning = true;

    }

    catch (error) {

        console.error(
            'Camera scanner error:',
            error
        );

        showMessage(
            'Unable to start camera. Please allow camera permission and try again.',
            'error'
        );

        await stopQrScanner();

    }

}


// ================================
// STOP QR CAMERA SCANNER
// ================================

async function stopQrScanner() {

    try {

        if (qrScanner && scannerRunning) {

            await qrScanner.stop();

            await qrScanner.clear();

        }

    }

    catch (error) {

        console.error(
            'Error stopping QR scanner:',
            error
        );

    }

    qrScanner = null;

    scannerRunning = false;

    const reader =
        document.getElementById('qr-reader');

    if (reader) {

        reader.style.display = 'none';

        reader.innerHTML = '';

    }

    const startButton =
        document.getElementById(
            'startScannerBtn'
        );

    const stopButton =
        document.getElementById(
            'stopScannerBtn'
        );

    if (startButton) {

        startButton.style.display =
            'inline-block';

    }

    if (stopButton) {

        stopButton.style.display =
            'none';

    }

}


// ================================
// VERIFY QR TOKEN
// ================================

async function verifyQrToken() {

    const tokenInput =
        document.getElementById('qrToken');

    if (!tokenInput) {

        showMessage(
            'QR token input field was not found.',
            'error'
        );

        return;

    }

    const qrToken =
        tokenInput.value.trim();

    if (!qrToken) {

        showMessage(
            'Please scan or enter QR code.',
            'warning'
        );

        return;

    }

    console.log(
        'Verifying QR token:',
        qrToken
    );

    try {

        const response =
            await fetch(
                '/api/security/verify-qr',
                {
                    method: 'POST',

                    headers: {
                        'Content-Type':
                            'application/json'
                    },

                    body: JSON.stringify({
                        qrToken: qrToken
                    })

                }
            );

        const result =
            await response.json();

        console.log(
            'QR verification response:',
            result
        );

        if (result.success) {

            currentLeaveData =
                result.data;

            displayVerificationResult(
                result.data,
                qrToken
            );

        }

        else {

            showMessage(
                result.message ||
                'Invalid QR code',
                'error'
            );

            const verificationResult =
                document.getElementById(
                    'verificationResult'
                );

            if (verificationResult) {

                verificationResult.style.display =
                    'none';

            }

        }

    }

    catch (error) {

        console.error(
            'QR verification error:',
            error
        );

        showMessage(
            'Error verifying QR code.',
            'error'
        );

    }

}


// ================================
// DISPLAY VERIFICATION RESULT
// ================================

function displayVerificationResult(
    data,
    scannedToken
) {

    console.log(
        'Displaying verification result:',
        data
    );

    const leave =
        data.leave || {};

    const student =
        data.student || {};

    const studentUser =
        student.user || {};

    const action =
        data.action || '';

    const qrToken =
        leave.qrToken ||
        scannedToken ||
        'N/A';

    let actionButton = '';


    // ================================
    // EXIT
    // ================================

    if (action === 'EXIT') {

        actionButton = `

            <button
                class="btn btn-primary"
                onclick="recordExit()">

                <i class="bi bi-box-arrow-right"></i>

                RECORD EXIT

            </button>

        `;

    }


    // ================================
    // RETURN
    // ================================

    else if (action === 'RETURN') {

        actionButton = `

            <button
                class="btn btn-success"
                onclick="recordReturn()">

                <i class="bi bi-box-arrow-left"></i>

                RECORD RETURN

            </button>

        `;

    }


    // ================================
    // COMPLETED
    // ================================

    else if (action === 'COMPLETED') {

        actionButton = `

            <p style="color: #198754;">

                <strong>
                    ✓ Leave cycle completed
                </strong>

            </p>

        `;

    }


    // ================================
    // STUDENT PHOTO
    // ================================

    let studentPhotoHTML = '';

    if (student.photoPath) {

        studentPhotoHTML = `

            <img
                src="/${student.photoPath}"
                class="student-photo-large"
                alt="Student Photo"
                onerror="this.style.display='none';"
            >

        `;

    }

    else {

        studentPhotoHTML = `

            <i
                class="bi bi-person-circle"
                style="font-size: 150px;">
            </i>

        `;

    }


    // ================================
    // RESULT HTML
    // ================================

    const resultHTML = `

        <div style="
            border: 2px solid #0d6efd;
            padding: 20px;
            border-radius: 10px;
            background: #ffffff;
        ">


            <!-- SUCCESS HEADER -->

            <div style="
                text-align: center;
                margin-bottom: 20px;
            ">

                <h3 style="color: #198754;">

                    <i class="bi bi-check-circle"></i>

                    QR Code Valid

                </h3>

                <p style="
                    margin: 5px 0;
                    color: #555;
                ">

                    QR verification successful

                </p>

            </div>


            <!-- QR TOKEN -->

            <div style="
                text-align: center;
                margin-bottom: 25px;
                padding: 12px;
                background: #f8f9fa;
                border-radius: 8px;
                border: 1px solid #ddd;
            ">

                <strong>
                    QR Token
                </strong>

                <div style="
                    font-size: 24px;
                    font-weight: bold;
                    letter-spacing: 3px;
                    margin-top: 5px;
                    color: #0d6efd;
                ">

                    ${qrToken}

                </div>

            </div>


            <!-- MAIN INFORMATION -->

            <div style="
                display: grid;
                grid-template-columns: auto 1fr;
                gap: 20px;
                align-items: start;
            ">


                <!-- STUDENT PHOTO -->

                <div style="
                    text-align: center;
                ">

                    ${studentPhotoHTML}

                </div>


                <!-- STUDENT DETAILS -->

                <div>

                    <h4>
                        Student Information
                    </h4>


                    <p>
                        <strong>Name:</strong>
                        ${studentUser.fullName || 'N/A'}
                    </p>


                    <p>
                        <strong>USN:</strong>
                        ${student.usn || 'N/A'}
                    </p>


                    <p>
                        <strong>Department:</strong>
                        ${student.department || 'N/A'}
                    </p>


                    <p>
                        <strong>Semester:</strong>
                        ${student.semester || 'N/A'}
                    </p>


                    <p>
                        <strong>Hostel Block:</strong>
                        ${student.hostelBlock || 'N/A'}
                    </p>


                    <p>
                        <strong>Room Number:</strong>
                        ${student.roomNumber || 'N/A'}
                    </p>


                    <p>
                        <strong>Phone:</strong>
                        ${studentUser.phone || 'N/A'}
                    </p>


                    <hr>


                    <h4>
                        Leave Details
                    </h4>


                    <p>
                        <strong>Leave Type:</strong>
                        ${leave.leaveType || 'N/A'}
                    </p>


                    <p>
                        <strong>Exit Date:</strong>
                        ${leave.exitDate || 'N/A'}
                    </p>


                    <p>
                        <strong>Return Date:</strong>
                        ${leave.returnDate || 'N/A'}
                    </p>


                    <p>
                        <strong>Destination:</strong>
                        ${leave.destination || 'N/A'}
                    </p>


                    <p>

                        <strong>Status:</strong>

                        <span class="badge badge-approved">

                            ${formatStatus(
                                leave.status
                            )}

                        </span>

                    </p>


                    <!-- GATE RECORD -->

                    ${
                        data.gateRecord
                            ?

                            `

                            <hr>

                            <h4>
                                Gate Record
                            </h4>


                            <p>

                                <strong>
                                    Exit Time:
                                </strong>

                                ${
                                    formatDateTime(
                                        data.gateRecord.exitTime
                                    )
                                }

                            </p>


                            <p>

                                <strong>
                                    Return Time:
                                </strong>

                                ${
                                    data.gateRecord.returnTime

                                        ?

                                        formatDateTime(
                                            data.gateRecord.returnTime
                                        )

                                        :

                                        'Not recorded yet'
                                }

                            </p>

                            `

                            :

                            ''

                    }

                </div>

            </div>


            <!-- ACTION -->

            <div style="
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px solid #ddd;
            ">

                ${actionButton}

            </div>


        </div>

    `;


    const resultDiv =
        document.getElementById(
            'verificationResult'
        );

    if (!resultDiv) {

        showMessage(
            'Verification result area was not found in security.html',
            'error'
        );

        return;

    }

    resultDiv.innerHTML =
        resultHTML;

    resultDiv.style.display =
        'block';


    // Scroll to result
    resultDiv.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

}


// ================================
// RECORD EXIT
// ================================

async function recordExit() {

    if (
        !currentLeaveData ||
        !currentLeaveData.leave
    ) {

        showMessage(
            'No leave data available.',
            'error'
        );

        return;

    }


    const qrToken =
        currentLeaveData.leave.qrToken;

    if (!qrToken) {

        showMessage(
            'QR token is missing from this leave.',
            'error'
        );

        return;

    }


    showConfirmation(
        'Confirm student exit?',
        async function () {

            try {

                const response =
                    await fetch(
                        '/api/security/record-exit',
                        {
                            method: 'POST',

                            headers: {
                                'Content-Type':
                                    'application/json'
                            },

                            body: JSON.stringify({

                                qrToken: qrToken

                            })

                        }
                    );


                const result =
                    await response.json();


                if (result.success) {

                    showMessage(
                        'Exit recorded successfully!',
                        'success'
                    );


                    document.getElementById(
                        'qrForm'
                    ).reset();


                    document.getElementById(
                        'verificationResult'
                    ).style.display = 'none';


                    currentLeaveData = null;


                    loadDashboardStats();

                }

                else {

                    showMessage(
                        result.message ||
                        'Unable to record exit.',
                        'error'
                    );

                }

            }

            catch (error) {

                console.error(
                    'Error recording exit:',
                    error
                );

                showMessage(
                    'Error recording exit.',
                    'error'
                );

            }

        }
    );

}


// ================================
// RECORD RETURN
// ================================

async function recordReturn() {

    if (
        !currentLeaveData ||
        !currentLeaveData.leave
    ) {

        showMessage(
            'No leave data available.',
            'error'
        );

        return;

    }


    const qrToken =
        currentLeaveData.leave.qrToken;

    if (!qrToken) {

        showMessage(
            'QR token is missing from this leave.',
            'error'
        );

        return;

    }


    showConfirmation(
        'Confirm student return?',
        async function () {

            try {

                const response =
                    await fetch(
                        '/api/security/record-return',
                        {
                            method: 'POST',

                            headers: {
                                'Content-Type':
                                    'application/json'
                            },

                            body: JSON.stringify({

                                qrToken: qrToken

                            })

                        }
                    );


                const result =
                    await response.json();


                if (result.success) {

                    showMessage(
                        'Return recorded successfully!',
                        'success'
                    );


                    document.getElementById(
                        'qrForm'
                    ).reset();


                    document.getElementById(
                        'verificationResult'
                    ).style.display = 'none';


                    currentLeaveData = null;


                    loadDashboardStats();

                }

                else {

                    // This will show the backend validation message
                    // without the browser "localhost:8080 says" popup.
                    showMessage(
                        result.message ||
                        'Unable to record return.',
                        'error'
                    );

                }

            }

            catch (error) {

                console.error(
                    'Error recording return:',
                    error
                );

                showMessage(
                    'Error recording return.',
                    'error'
                );

            }

        }
    );

}


// ================================
// LOAD GATE RECORDS
// ================================

async function loadGateRecords() {

    try {

        const response =
            await fetch(
                '/api/security/gate-records'
            );


        const data =
            await response.json();


        const records =
            data.data || [];


        const tbody =
            document.querySelector(
                '#recordsTable tbody'
            );


        if (!tbody) {
            return;
        }


        tbody.innerHTML = '';


        if (records.length === 0) {

            tbody.innerHTML = `

                <tr>

                    <td colspan="5"
                        style="text-align: center;">

                        No records found

                    </td>

                </tr>

            `;

            return;

        }


        records.forEach(record => {

            const tr =
                document.createElement('tr');


            const student =
                record.student || {};

            const studentUser =
                student.user || {};


            tr.innerHTML = `

                <td>
                    ${studentUser.fullName || 'N/A'}
                </td>

                <td>
                    ${student.usn || 'N/A'}
                </td>

                <td>
                    ${formatDateTime(
                        record.exitTime
                    )}
                </td>

                <td>

                    ${
                        record.returnTime

                            ?

                            formatDateTime(
                                record.returnTime
                            )

                            :

                            `
                            <span style="color: orange;">
                                Not returned
                            </span>
                            `

                    }

                </td>

                <td>

                    <span class="badge badge-${
                        record.status === 'EXITED'
                            ? 'pending'
                            : 'approved'
                    }">

                        ${record.status || 'N/A'}

                    </span>

                </td>

            `;


            tbody.appendChild(tr);

        });

    }

    catch (error) {

        console.error(
            'Error loading gate records:',
            error
        );

        showMessage(
            'Error loading gate records.',
            'error'
        );

    }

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


// ============================================================
// SMARTEXIT MESSAGE MODAL
// ============================================================

function showMessage(message, type = 'info') {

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


    let icon = 'bi-info-circle';

    let iconColor = 'var(--pes-blue)';

    let title = 'Information';


    if (type === 'success') {

        icon = 'bi-check-circle';

        iconColor = '#198754';

        title = 'Success';

    }

    else if (type === 'error') {

        icon = 'bi-exclamation-circle';

        iconColor = '#dc3545';

        title = 'Error';

    }

    else if (type === 'warning') {

        icon = 'bi-exclamation-triangle';

        iconColor = '#f0ad4e';

        title = 'Warning';

    }


    modal.innerHTML = `

        <div class="confirm-modal">

            <div
                class="confirm-modal-icon"
                style="color: ${iconColor};">

                <i class="bi ${icon}"></i>

            </div>


            <h3>
                ${title}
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


// ============================================================
// CLOSE MESSAGE MODAL
// ============================================================

function closeMessage() {

    const modal =
        document.getElementById(
            'smartExitMessageModal'
        );


    if (modal) {

        modal.remove();

    }

}


// ============================================================
// SMARTEXIT CUSTOM CONFIRMATION MODAL
// ============================================================

function showConfirmation(message, callback) {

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


// ============================================================
// CONFIRM ACTION
// ============================================================

function confirmAction() {

    if (
        typeof window.confirmCallback ===
        'function'
    ) {

        window.confirmCallback();

    }


    closeConfirmation();

}


// ============================================================
// CLOSE CONFIRMATION
// ============================================================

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
        function () {

            stopQrScanner();

            localStorage.clear();

            window.location.href =
                '/';

        }
    );

}


// ================================
// CLEAN UP CAMERA
// ================================

window.addEventListener(
    'beforeunload',
    function () {

        stopQrScanner();

    }
);