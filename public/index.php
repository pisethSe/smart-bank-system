<?php
$pageTitle = 'Smart Banking for a Smarter Future';
require_once '../config/constants.php';
require_once '../app/middleware/AuthMiddleware.php';

// Get current user if authenticated (for header navigation)
$currentUser = AuthMiddleware::getCurrentUser();
$currentPath = $_SERVER['REQUEST_URI'] ?? '';
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo APP_NAME; ?> - <?php echo $pageTitle ?? 'Smart Banking for a Smarter Future'; ?></title>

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
        html { scroll-padding-top: 5rem; }
        #investor-portal:target { display: block; }
    </style>
</head>
<body class="bg-gray-50">

<?php include '../resources/templates/header.php'; ?>

<main>
<!-- Hero Section -->
<?php require_once '../components/hero_section.php'; ?>

<!-- Features Section -->
<?php require_once '../components/features_section.php'; ?>


<!-- Customer & Investor Benefits Section -->
<?php require_once '../components/benefits_section.php'; ?>

<!-- Trust & Compliance Section -->
<?php require_once '../components/trust_section.php'; ?>


<!-- Call-to-Action Section -->
<?php require_once '../components/cta_section.php'; ?>

<!-- Investor Portal Section (Hidden by default, shown when clicked) -->
<?php require_once '../components/investor_portal.php'; ?>

</main>
<?php include '../resources/templates/footer.php'; ?>
</body>
</html>

