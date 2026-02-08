import express from 'express';
import { getAllSettings, getSetting, setSetting } from '../db.js';
import { broadcastEvent } from '../utils/sse.js';

const router = express.Router();

// Get all settings
router.get('/', async (req, res) => {
  try {
    const settings = await getAllSettings();

    // Convert to key-value object
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });

    res.json(settingsObj);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Get single setting
router.get('/:key', async (req, res) => {
  try {
    const setting = await getSetting(req.params.key);

    if (!setting) {
      return res.status(404).json({ error: 'Setting not found' });
    }

    res.json({ key: req.params.key, value: setting.value });
  } catch (error) {
    console.error('Error fetching setting:', error);
    res.status(500).json({ error: 'Failed to fetch setting' });
  }
});

// Update setting
router.put('/:key', express.json(), async (req, res) => {
  try {
    const { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({ error: 'Missing required field: value' });
    }

    await setSetting(req.params.key, String(value));

    // Broadcast update
    broadcastEvent('settings_changed', {
      key: req.params.key,
      value: String(value)
    });

    res.json({ key: req.params.key, value: String(value) });
  } catch (error) {
    console.error('Error updating setting:', error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Toggle auto-reply (convenience endpoint)
router.post('/auto-reply', express.json(), async (req, res) => {
  try {
    const { enabled } = req.body;

    if (typeof enabled !== 'boolean') {
      return res.status(400).json({
        error: 'Missing or invalid field: enabled (must be boolean)'
      });
    }

    const value = enabled ? 'true' : 'false';
    await setSetting('auto_reply_enabled', value);

    // Broadcast update
    broadcastEvent('settings_changed', {
      key: 'auto_reply_enabled',
      value
    });

    res.json({
      key: 'auto_reply_enabled',
      value,
      enabled
    });
  } catch (error) {
    console.error('Error toggling auto-reply:', error);
    res.status(500).json({ error: 'Failed to toggle auto-reply' });
  }
});

export default router;
