const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

router.post('/', auth, checkRole('admin'), propertyController.createProperty);
router.get('/', auth, propertyController.getAllProperties);
router.get('/available', auth, propertyController.getAvailableProperties);
router.get('/projects', auth, propertyController.getProjectNames);
router.get('/project/:projectName', auth, propertyController.getPropertiesByProject); // NEW ROUTE
router.get('/:propertyId', auth, propertyController.getPropertyById);
router.put('/:propertyId', auth, checkRole('admin'), propertyController.updateProperty);
router.delete('/:propertyId', auth, checkRole('admin'), propertyController.deleteProperty);

module.exports = router;