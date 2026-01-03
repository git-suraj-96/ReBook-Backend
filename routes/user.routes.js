const router = require('express').Router();
const {handleUserSignup, handleLogin, verify} = require('../controllers/user.controllers');

router.post('/signup', handleUserSignup);
router.post('/login', handleLogin);
router.post('/verify', verify)

module.exports = router;