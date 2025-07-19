// server/middleware/roleMiddleware.js

const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated. User not attached to request.' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: `Access denied. Role '${req.user.role}' is not authorized for this action.` });
        }
        next();
    };
};

module.exports = { authorizeRoles };