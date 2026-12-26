<?php
require_once '../vendor/autoload.php';
require_once '../config/constants.php';
require_once '../app/controllers/AuthController.php';
require_once '../app/middleware/AuthMiddleware.php';

// Get current user if authenticated (for header navigation)
$currentUser = AuthMiddleware::getCurrentUser();
$currentPath = $_SERVER['REQUEST_URI'] ?? '';

$attempted = $_SERVER['REQUEST_METHOD'] === 'POST' || isset($_GET['username']) || isset($_GET['password']);
try {
    $response = $attempted ? (new AuthController())->login() : [];
} catch (PDOException $exception) {
    error_log('Sign-in database error ' . $exception->getCode());
    http_response_code(503);
    $response = ['error' => 'Sign-in is unavailable. Please try again later.'];
}

if (($response['error'] ?? null) === 'Invalid credentials') {
    $response['error'] = 'Check your username and password and try again.';
}

if (isset($response['success']) && $response['success']) {
    header('Location: dashboard.php');
    exit();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sign in to SmartBank</title>
     <!-- Tailwind CSS -->
    <link href="<?php echo BASE_URL; ?>/assets/css/main.css" rel="stylesheet">

    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <!-- Custom styles -->
    <style>
        .gradient-bg {
            background: linear-gradient(135deg, #1E3A8A 0%, #10B981 100%);
        }
        .nav-link {
            transition: all 0.3s ease;
        }
        .nav-link:hover {
            transform: translateY(-1px);
        }
        .dropdown-menu {
            opacity: 0;
            visibility: hidden;
            transform: translateY(-10px);
            transition: all 0.3s ease;
        }
        .dropdown-menu.show {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
        }
        main { min-height: calc(100svh - 4rem); }
        #sign-in input:focus-visible, #sign-in button:focus-visible {
            outline: 3px solid #1e3a8a;
            outline-offset: 3px;
        }
        #sign-in button { min-height: 44px; background: #047857; }
        #sign-in button:hover { background: #065f46; }
        #sign-in button:disabled { opacity: .7; cursor: wait; }
    </style>
</head>
<body class="bg-white">
    <!-- Header -->
    <?php include '../resources/templates/header.php'; ?>

    <main class="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div class="max-w-md w-full space-y-8">
            <div>
                <h2 class="text-center text-3xl font-semibold text-gray-900">
                    Sign in to SmartBank
                </h2>
                <?php if (isset($response['error'])): ?>
                    <div class="mt-4 bg-red-50 rounded-md p-4" role="alert">
                        <p class="text-red-700"><?php echo htmlspecialchars($response['error']); ?></p>
                    </div>
                <?php endif; ?>
            </div>
            <form id="sign-in" class="mt-8 space-y-6" method="POST">
                <div class="space-y-4">
                    <div>
                        <label for="username" class="block mb-2 text-sm font-medium text-gray-900">Username</label>
                        <input id="username" name="username" type="text" autocomplete="username" required
                               value="<?= htmlspecialchars(is_string($_POST['username'] ?? null) ? $_POST['username'] : '', ENT_QUOTES, 'UTF-8') ?>"
                               class="block w-full rounded-md p-3 border border-gray-500 text-gray-900 focus:ring-2 focus:ring-blue-600">
                    </div>
                    <div>
                        <label for="password" class="block mb-2 text-sm font-medium text-gray-900">Password</label>
                        <input id="password" name="password" type="password" autocomplete="current-password" required
                               class="block w-full rounded-md p-3 border border-gray-500 text-gray-900 focus:ring-2 focus:ring-blue-600">
                    </div>
                </div>

                <div>
                    <button type="submit" name="login_submit"
                            class="relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white">
                        Sign in
                    </button>
                </div>
            </form>
        </div>
    </main>
    <script>
        const signIn = document.getElementById('sign-in');
        const submit = signIn.querySelector('button[type="submit"]');
        signIn.addEventListener('submit', event => {
            if (submit.disabled) {
                event.preventDefault();
                return;
            }
            submit.disabled = true;
            submit.textContent = 'Signing in…';
        });
        window.addEventListener('pageshow', () => {
            submit.disabled = false;
            submit.textContent = 'Sign in';
        });
    </script>
    <!-- Footer -->
    <?php include '../resources/templates/footer.php'; ?>
</body>
</html>