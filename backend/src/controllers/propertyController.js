const Property = require('../models/Property');
const Booking = require('../models/Booking');
const { Op } = require('sequelize');

const propertyController = {
  // Create property (Admin only)
  createProperty: async (req, res) => {
    try {
      const propertyData = { ...req.body };

      console.log('📝 Incoming property data:', propertyData);

      // Convert empty strings to appropriate values
      const optionalNumericFields = ['balconyArea', 'utilityArea', 'commonArea'];
      const defaultZeroFields = [
        'floorRiseCharges', 'facingCharges', 'premiumViewCharges',
        'amenitiesCharges', 'clubMembership', 'legalCharges'
      ];

      // Handle optional numeric fields (can be null)
      optionalNumericFields.forEach(field => {
        if (propertyData[field] === '' || propertyData[field] === null || propertyData[field] === undefined) {
          propertyData[field] = null;
        } else {
          propertyData[field] = parseFloat(propertyData[field]) || null;
        }
      });

      // Handle fields that default to 0
      defaultZeroFields.forEach(field => {
        if (propertyData[field] === '' || propertyData[field] === null || propertyData[field] === undefined) {
          propertyData[field] = 0;
        } else {
          propertyData[field] = parseFloat(propertyData[field]) || 0;
        }
      });

      // Handle car parking (default to 0)
      if (propertyData.carParkingCount === '' || propertyData.carParkingCount === null) {
        propertyData.carParkingCount = 0;
      } else {
        propertyData.carParkingCount = parseInt(propertyData.carParkingCount) || 0;
      }

      // Convert required numeric fields
      if (propertyData.saleableArea) {
        propertyData.saleableArea = parseFloat(propertyData.saleableArea);
      }
      if (propertyData.carpetArea) {
        propertyData.carpetArea = parseFloat(propertyData.carpetArea);
      }
      if (propertyData.basePricePerSqft) {
        propertyData.basePricePerSqft = parseFloat(propertyData.basePricePerSqft);
      }

      // Handle optional string fields
      if (propertyData.block === '') {
        propertyData.block = null;
      }

      // Set default status if not provided
      if (!propertyData.status) {
        propertyData.status = 'available';
      }

      console.log('✅ Processed property data:', propertyData);

      // Validate required fields
      const requiredFields = ['projectName', 'tower', 'floor', 'apartmentNo', 'facing', 'saleableArea', 'carpetArea', 'basePricePerSqft'];
      const missingFields = requiredFields.filter(field => !propertyData[field]);

      if (missingFields.length > 0) {
        return res.status(400).json({ 
          error: `Missing required fields: ${missingFields.join(', ')}` 
        });
      }

      const property = await Property.create(propertyData);

      res.status(201).json({
        message: 'Property created successfully',
        property
      });
    } catch (error) {
      console.error('❌ Create property error:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);

      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ 
          error: 'Apartment number already exists' 
        });
      }

      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({ 
          error: error.errors.map(e => e.message).join(', ') 
        });
      }

      res.status(500).json({ 
        error: 'Failed to create property',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  // Get all properties
  getAllProperties: async (req, res) => {
    try {
      const { status, projectName } = req.query;
      const where = { isActive: true };

      if (status) where.status = status;
      if (projectName) where.projectName = { [Op.iLike]: `%${projectName}%` };

      const properties = await Property.findAll({
        where,
        order: [['projectName', 'ASC'], ['tower', 'ASC'], ['floor', 'ASC']]
      });

      res.json({ properties });
    } catch (error) {
      console.error('Get properties error:', error);
      res.status(500).json({ error: 'Failed to fetch properties' });
    }
  },

  // Get available properties
  getAvailableProperties: async (req, res) => {
    try {
      const properties = await Property.findAll({
        where: { status: 'available', isActive: true },
        order: [['projectName', 'ASC'], ['tower', 'ASC'], ['floor', 'ASC']]
      });

      res.json({ properties });
    } catch (error) {
      console.error('Get available properties error:', error);
      res.status(500).json({ error: 'Failed to fetch available properties' });
    }
  },

  // Get property by ID
  getPropertyById: async (req, res) => {
    try {
      const { propertyId } = req.params;

      if (!propertyId) {
        return res.status(400).json({ error: 'Property ID is required' });
      }

      const property = await Property.findByPk(propertyId);
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }

      res.json({ property });
    } catch (error) {
      console.error('Get property error:', error);
      res.status(500).json({ error: 'Failed to fetch property' });
    }
  },

  // Update property (Admin only)
  updateProperty: async (req, res) => {
    try {
      const { propertyId } = req.params;
      const updateData = { ...req.body };

      const property = await Property.findByPk(propertyId);
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }

      // If status is changing from booked to available, cancel related booking
      if (property.status === 'booked' && updateData.status === 'available') {
        const booking = await Booking.findOne({ 
          where: { propertyId, status: { [Op.not]: 'cancelled' } }
        });
        if (booking) {
          await booking.update({ status: 'cancelled' });
        }
      }

      // Process numeric fields same as create
      const optionalNumericFields = ['balconyArea', 'utilityArea', 'commonArea'];
      const defaultZeroFields = [
        'floorRiseCharges', 'facingCharges', 'premiumViewCharges',
        'amenitiesCharges', 'clubMembership', 'legalCharges'
      ];

      optionalNumericFields.forEach(field => {
        if (updateData[field] === '' || updateData[field] === null || updateData[field] === undefined) {
          updateData[field] = null;
        } else if (updateData[field] !== undefined) {
          updateData[field] = parseFloat(updateData[field]) || null;
        }
      });

      defaultZeroFields.forEach(field => {
        if (updateData[field] === '' || updateData[field] === null) {
          updateData[field] = 0;
        } else if (updateData[field] !== undefined) {
          updateData[field] = parseFloat(updateData[field]) || 0;
        }
      });

      if (updateData.carParkingCount !== undefined) {
        updateData.carParkingCount = parseInt(updateData.carParkingCount) || 0;
      }

      if (updateData.block === '') {
        updateData.block = null;
      }

      // Convert required numeric fields if present
      ['saleableArea', 'carpetArea', 'basePricePerSqft'].forEach(field => {
        if (updateData[field] !== undefined) {
          updateData[field] = parseFloat(updateData[field]);
        }
      });

      await property.update(updateData);

      res.json({
        message: 'Property updated successfully',
        property
      });
    } catch (error) {
      console.error('Update property error:', error);
      res.status(500).json({ error: 'Failed to update property' });
    }
  },

  // Delete property (Admin only)
  deleteProperty: async (req, res) => {
    try {
      const { propertyId } = req.params;

      const property = await Property.findByPk(propertyId);
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }

      // Check if property has bookings
      const bookings = await Booking.findAll({ where: { propertyId } });
      if (bookings.length > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete property with existing bookings. Mark as inactive instead.' 
        });
      }

      await property.destroy();

      res.json({ message: 'Property deleted successfully' });
    } catch (error) {
      console.error('Delete property error:', error);
      res.status(500).json({ error: 'Failed to delete property' });
    }
  },

  // Get project names
  getProjectNames: async (req, res) => {
    try {
      const projects = await Property.findAll({
        attributes: ['projectName'],
        group: ['projectName'],
        where: { isActive: true },
        raw: true
      });

      const projectNames = [...new Set(projects.map(p => p.projectName))];

      res.json({ projectNames });
    } catch (error) {
      console.error('Get project names error:', error);
      res.status(500).json({ error: 'Failed to fetch project names' });
    }
  },

  // Get properties by project name (NEW FEATURE)
  getPropertiesByProject: async (req, res) => {
    try {
      const { projectName } = req.params;

      if (!projectName) {
        return res.status(400).json({ error: 'Project name is required' });
      }

      const properties = await Property.findAll({
        where: { 
          projectName,
          status: 'available',
          isActive: true 
        },
        order: [['tower', 'ASC'], ['floor', 'ASC'], ['apartmentNo', 'ASC']]
      });

      res.json({ properties });
    } catch (error) {
      console.error('Get properties by project error:', error);
      res.status(500).json({ error: 'Failed to fetch properties' });
    }
  }
};

module.exports = propertyController;