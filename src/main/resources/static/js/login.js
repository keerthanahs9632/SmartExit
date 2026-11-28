// SmartExit Login JavaScript

document.addEventListener('DOMContentLoaded', function() {

    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');

    // Password toggle
    togglePassword.addEventListener('click', function() {

        const type =
            passwordInput.getAttribute('type') === 'password'
                ? 'text'
                : 'password';

        passwordInput.setAttribute('type', type);

        if (type === 'password') {
            togglePassword.classList.remove('bi-eye-slash');
            togglePassword.classList.add('bi-eye');
        } else {
            togglePassword.classList.remove('bi-eye');
            togglePassword.classList.add('bi-eye-slash');
        }
    });


    // Login form submission
    loginForm.addEventListener('submit', async function(e) {

        e.preventDefault();

        const usernameOrEmail =
            document.getElementById('usernameOrEmail').value.trim();

        const password =
            document.getElementById('password').value;


        if (!usernameOrEmail || !password) {

            showAlert(
                'Please enter both username and password',
                'danger'
            );

            return;
        }


        // Disable button and show loading
        loginBtn.disabled = true;

        loginBtn.innerHTML =
            '<i class="bi bi-hourglass-split"></i> Logging in...';


        try {

            const response = await fetch('/api/auth/login', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                },

                body: JSON.stringify({
                    usernameOrEmail: usernameOrEmail,
                    password: password
                })

            });


            const data = await response.json();


            if (data.success) {

                showAlert(
                    'Login successful! Redirecting...',
                    'success'
                );


                // Store user information
                localStorage.setItem(
                    'userRole',
                    data.role
                );

                localStorage.setItem(
                    'userId',
                    data.userId
                );

                localStorage.setItem(
                    'fullName',
                    data.fullName
                );


                // Redirect based on role
                setTimeout(() => {

                    switch (data.role) {

                        case 'ADMIN':

                            window.location.href =
                                'admin.html';

                            break;


                        case 'STUDENT':

                            window.location.href =
                                'student.html';

                            break;


                        case 'WARDEN':

                            window.location.href =
                                'warden.html';

                            break;


                        case 'HOD':

                            window.location.href =
                                'hod.html';

                            break;


                        // HOD Alternate Professor
                        // uses the same HOD dashboard
                        case 'HOD_ALTERNATE':

                            window.location.href =
                                'hod.html';

                            break;


                        case 'SECURITY':

                            window.location.href =
                                'security.html';

                            break;


                        default:

                            showAlert(
                                'Invalid role',
                                'danger'
                            );

                            loginBtn.disabled = false;

                            loginBtn.innerHTML =
                                '<i class="bi bi-box-arrow-in-right"></i> Login';

                            break;
                    }

                }, 1000);

            } else {

                showAlert(
                    data.message ||
                    'Invalid username or password',
                    'danger'
                );

                loginBtn.disabled = false;

                loginBtn.innerHTML =
                    '<i class="bi bi-box-arrow-in-right"></i> Login';
            }


        } catch (error) {

            console.error('Login error:', error);

            showAlert(
                'Connection error. Please try again.',
                'danger'
            );

            loginBtn.disabled = false;

            loginBtn.innerHTML =
                '<i class="bi bi-box-arrow-in-right"></i> Login';
        }

    });

});


function showAlert(message, type) {

    const alertBox =
        document.getElementById('alertBox');

    alertBox.className =
        `alert alert-${type}`;

    alertBox.textContent = message;

    alertBox.style.display = 'block';


    setTimeout(() => {

        alertBox.style.display = 'none';

    }, 5000);
}