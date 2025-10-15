const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/properties - list all properties
router.get('/', async (req, res) => {
  try {
    const properties = await query(
      'SELECT id, name, address, city, state, zip_code, price, description, created_at, updated_at FROM properties ORDER BY created_at DESC'
    );
    res.json(properties);
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({ message: 'Failed to fetch properties' });
  }
});

// GET /api/properties/:id - get a single property by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      'SELECT id, name, address, city, state, zip_code, price, description, created_at, updated_at FROM properties WHERE id = ? LIMIT 1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({ message: 'Failed to fetch property' });
  }
});

// POST /api/properties - create a new property
router.post('/', async (req, res) => {
  try {
    const { name, address, city, state, zip_code, price, description } = req.body;

    if (!name || !address || !city || !state || !zip_code || price == null) {
      return res.status(400).json({
        message: 'name, address, city, state, zip_code, and price are required',
      });
    }

    const result = await query(
      'INSERT INTO properties (name, address, city, state, zip_code, price, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, address, city, state, zip_code, price, description || null]
    );

    const created = await query(
      'SELECT id, name, address, city, state, zip_code, price, description, created_at, updated_at FROM properties WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Error creating property:', error);
    res.status(500).json({ message: 'Failed to create property' });
  }
});

// PUT /api/properties/:id - update a property
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const allowedFields = ['name', 'address', 'city', 'state', 'zip_code', 'price', 'description'];
    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates.push(`${field} = ?`);
        values.push(req.body[field]);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No valid fields provided to update' });
    }

    values.push(id);

    const result = await query(`UPDATE properties SET ${updates.join(', ')} WHERE id = ?`, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const updated = await query(
      'SELECT id, name, address, city, state, zip_code, price, description, created_at, updated_at FROM properties WHERE id = ? LIMIT 1',
      [id]
    );

    res.json(updated[0]);
  } catch (error) {
    console.error('Error updating property:', error);
    res.status(500).json({ message: 'Failed to update property' });
  }
});

// DELETE /api/properties/:id - delete a property
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM properties WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting property:', error);
    res.status(500).json({ message: 'Failed to delete property' });
  }
});

module.exports = router;
