const getJwtSecret = () => {
    if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
        console.warn('WARNING: JWT_SECRET is not set in production environment!');
    }
    return process.env.JWT_SECRET || 'secret123';
};

module.exports = { getJwtSecret };
