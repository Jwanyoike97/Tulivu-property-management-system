const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/tenants - list all tenants
router.get('/', async (req, res) => {
  try {
    const tenants = await query(
      'SELECT id, first_name, last_name, email, phone, property_id, move_in_date, move_out_date, created_at, updated_at FROM tenants ORDER BY created_at DESC'
    );
    res.json(tenants);
  } catch (error) {
    console.error('Error fetching tenants:', error);
    res.status(500).json({ message: 'Failed to fetch tenants' });
  }
});

// GET /api/tenants/:id - get a tenant by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      'SELECT id, first_name, last_name, email, phone, property_id, move_in_date, move_out_date, created_at, updated_at FROM tenants WHERE id = ? LIMIT 1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching tenant:', error);
    res.status(500).json({ message: 'Failed to fetch tenant' });
  }
});

// POST /api/tenants - create a new tenant
router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, property_id, move_in_date, move_out_date } = req.body;

    if (!first_name || !last_name || !email) {
      return res.status(400).json({ message: 'first_name, last_name, and email are required' });
    }

    const result = await query(
      'INSERT INTO tenants (first_name, last_name, email, phone, property_id, move_in_date, move_out_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [first_name, last_name, email, phone || null, property_id || null, move_in_date || null, move_out_date || null]
    );

    const created = await query(
      'SELECT id, first_name, last_name, email, phone, property_id, move_in_date, move_out_date, created_at, updated_at FROM tenants WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Error creating tenant:', error);
    res.status(500).json({ message: 'Failed to create tenant' });
  }
});

// PUT /api/tenants/:id - update a tenant
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const allowedFields = ['first_name', 'last_name', 'email', 'phone', 'property_id', 'move_in_date', 'move_out_date'];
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

    const result = await query(`UPDATE tenants SET ${updates.join(', ')} WHERE id = ?`, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const updated = await query(
      'SELECT id, first_name, last_name, email, phone, property_id, move_in_date, move_out_date, created_at, updated_at FROM tenants WHERE id = ? LIMIT 1',
      [id]
    );

    res.json(updated[0]);
  } catch (error) {
    console.error('Error updating tenant:', error);
    res.status(500).json({ message: 'Failed to update tenant' });
  }
});

// DELETE /api/tenants/:id - delete a tenant
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM tenants WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting tenant:', error);
    res.status(500).json({ message: 'Failed to delete tenant' });
  }
});

module.exports = router;
