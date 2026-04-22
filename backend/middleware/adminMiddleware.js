/* ============================================================
   EXPLANATION: adminMiddleware.js provides ROLE-BASED AUTHORIZATION.
   
   The difference between Authentication and Authorization:
   - Authentication: "Who are you?" → Handled by authMiddleware (JWT)
   - Authorization: "What are you allowed to do?" → Handled HERE
   
   This middleware runs AFTER authMiddleware (protect).
   By the time this runs, req.user is already set.
   
   We simply check: does req.user.role === 'admin'?
   - Yes → call next() → allow access to the admin route
   - No  → return 403 Forbidden (user is authenticated but not authorized)
   
   Usage in routes:
   router.get('/all', protect, adminOnly, getAllTransactions);
   The chain: request → protect (verify JWT) → adminOnly (check role) → controller
   ============================================================ */

const adminOnly = (req, res, next) => {
  // req.user is set by the protect middleware that runs before this
  if (req.user && req.user.role === 'admin') {
    next(); // User is an admin — allow access
  } else {
    // User is logged in but doesn't have admin role — 403 Forbidden
    res.status(403).json({
      error: 'Access denied. Admin privileges required for this action.',
    });
  }
};

module.exports = { adminOnly };
