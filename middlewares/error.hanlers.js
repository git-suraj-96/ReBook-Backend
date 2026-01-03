const ErrorHandler = (err, req, res, next) => {
    console.log(err.stack);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
        From: "Error-Handler File"
    });
};

module.exports = ErrorHandler;