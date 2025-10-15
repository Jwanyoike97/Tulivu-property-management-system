const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /api/leases - list all leases
router.get('/', async (req, res) => {
  try {
    const leases = await query(
      'SELECT id, tenant_id, property_id, start_date, end_date, rent, created_at, updated_at FROM leases ORDER BY created_at DESC'
    );
    res.json(leases);
  } catch (error) {
    console.error('Error fetching leases:', error);
    res.status(500).json({ message: 'Failed to fetch leases' });
  }
});

// GET /api/leases/:id - get a lease by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      'SELECT id, tenant_id, property_id, start_date, end_date, rent, created_at, updated_at FROM leases WHERE id = ? LIMIT 1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Lease not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching lease:', error);
    res.status(500).json({ message: 'Failed to fetch lease' });
  }
});

// POST /api/leases - create a new lease
router.post('/', async (req, res) => {
  try {
    const { tenant_id, property_id, start_date, end_date, rent } = req.body;

    if (!tenant_id || !property_id || !start_date || !end_date || rent == null) {
      return res.status(400).json({
        message: 'tenant_id, property_id, start_date, end_date, and rent are required',
      });
    }

    const result = await query(
      'INSERT INTO leases (tenant_id, property_id, start_date, end_date, rent) VALUES (?, ?, ?, ?, ?)',
      [tenant_id, property_id, start_date, end_date, rent]
    );

    const created = await query(
      'SELECT id, tenant_id, property_id, start_date, end_date, rent, created_at, updated_at FROM leases WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Error creating lease:', error);
    res.status(500).json({ message: 'Failed to create lease' });
  }
});

// PUT /api/leases/:id - update a lease
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const allowedFields = ['tenant_id', 'property_id', 'start_date', 'end_date', 'rent'];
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

    const result = await query(`UPDATE leases SET ${updates.join(', ')} WHERE id = ?`, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Lease not found' });
    }

    const updated = await query(
      'SELECT id, tenant_id, property_id, start_date, end_date, rent, created_at, updated_at FROM leases WHERE id = ? LIMIT 1',
      [id]
    );

    res.json(updated[0]);
  } catch (error) {
    console.error('Error updating lease:', error);
    res.status(500).json({ message: 'Failed to update lease' });
  }
});

// DELETE /api/leases/:id - delete a lease
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM leases WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Lease not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting lease:', error);
    res.status(500).json({ message: 'Failed to delete lease' });
  }
});

module.exports = router;
