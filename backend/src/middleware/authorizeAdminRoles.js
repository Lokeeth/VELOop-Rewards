
const authorizeAdminRoles = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.admin) {
        return res.status(401).json({
          success: false,
          message: "Admin authentication required."
        });
      }

      if (!allowedRoles.includes(req.admin.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action."
        });
      }

      next();

    } catch (error) {
      console.error("Admin authorization error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Admin authorization failed."
      });
    }
  };
};

module.exports = authorizeAdminRoles;
