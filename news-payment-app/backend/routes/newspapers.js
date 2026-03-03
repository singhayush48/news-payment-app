const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const supabase = require('../config/supabase');

// Get all newspapers - PUBLIC (no auth needed for registration)
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('newspapers')
      .select('*')
      .eq('active', true)
      .order('name');
    if (error) return res.status(500).json({ error: 'Failed to fetch newspapers' });
    res.json({ newspapers: data });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create newspaper (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, price, language } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price required' });
    const { data, error } = await supabase
      .from('newspapers')
      .insert([{ name, price, language }])
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'Failed to create newspaper' });
    res.status(201).json({ newspaper: data });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update newspaper (admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, price, language, active } = req.body;
    const { data, error } = await supabase
      .from('newspapers')
      .update({ name, price, language, active })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'Failed to update newspaper' });
    res.json({ newspaper: data });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete newspaper (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { error } = await supabase
      .from('newspapers')
      .delete()
      .eq('id', req.params.id);
    if (error) return res.status(500).json({ error: 'Failed to delete newspaper' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;