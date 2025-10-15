const express = require('express');
const router = express.Router();

// Child routers
const propertiesRouter = require('./properties');
const tenantsRouter = require('./tenants');
const leasesRouter = require('./leases');

// Mount routers
router.use('/properties', propertiesRouter);
router.use('/tenants', tenantsRouter);
router.use('/leases', leasesRouter);

module.exports = router;