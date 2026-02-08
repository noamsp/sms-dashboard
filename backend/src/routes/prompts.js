import express from 'express';
import {
  getAllPrompts,
  getPromptById,
  createPrompt,
  updatePrompt,
  deletePrompt,
  activatePrompt
} from '../db.js';
import { broadcastEvent } from '../utils/sse.js';

const router = express.Router();

// Get all prompts
router.get('/', async (req, res) => {
  try {
    const prompts = await getAllPrompts();
    res.json(prompts);
  } catch (error) {
    console.error('Error fetching prompts:', error);
    res.status(500).json({ error: 'Failed to fetch prompts' });
  }
});

// Get single prompt
router.get('/:id', async (req, res) => {
  try {
    const prompt = await getPromptById(req.params.id);

    if (!prompt) {
      return res.status(404).json({ error: 'Prompt not found' });
    }

    res.json(prompt);
  } catch (error) {
    console.error('Error fetching prompt:', error);
    res.status(500).json({ error: 'Failed to fetch prompt' });
  }
});

// Create new prompt
router.post('/', express.json(), async (req, res) => {
  try {
    const { name, promptText } = req.body;

    if (!name || !promptText) {
      return res.status(400).json({
        error: 'Missing required fields: name and promptText'
      });
    }

    const prompt = await createPrompt(name, promptText);

    // Broadcast update
    broadcastEvent('prompt_created', { prompt });

    res.json(prompt);
  } catch (error) {
    console.error('Error creating prompt:', error);
    res.status(500).json({ error: 'Failed to create prompt' });
  }
});

// Update prompt
router.put('/:id', express.json(), async (req, res) => {
  try {
    const { name, promptText } = req.body;

    if (!name || !promptText) {
      return res.status(400).json({
        error: 'Missing required fields: name and promptText'
      });
    }

    const prompt = await updatePrompt(req.params.id, name, promptText);

    // Broadcast update
    broadcastEvent('prompt_updated', { prompt });

    res.json(prompt);
  } catch (error) {
    console.error('Error updating prompt:', error);
    res.status(500).json({ error: 'Failed to update prompt' });
  }
});

// Delete prompt
router.delete('/:id', async (req, res) => {
  try {
    const prompt = await getPromptById(req.params.id);

    if (!prompt) {
      return res.status(404).json({ error: 'Prompt not found' });
    }

    if (prompt.is_active) {
      return res.status(400).json({
        error: 'Cannot delete active prompt. Activate another prompt first.'
      });
    }

    await deletePrompt(req.params.id);

    // Broadcast update
    broadcastEvent('prompt_deleted', { promptId: req.params.id });

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting prompt:', error);
    res.status(500).json({ error: 'Failed to delete prompt' });
  }
});

// Activate prompt
router.post('/:id/activate', async (req, res) => {
  try {
    const prompt = await getPromptById(req.params.id);

    if (!prompt) {
      return res.status(404).json({ error: 'Prompt not found' });
    }

    await activatePrompt(req.params.id);

    const updatedPrompt = await getPromptById(req.params.id);

    // Broadcast update
    broadcastEvent('prompt_activated', { prompt: updatedPrompt });

    res.json(updatedPrompt);
  } catch (error) {
    console.error('Error activating prompt:', error);
    res.status(500).json({ error: 'Failed to activate prompt' });
  }
});

export default router;
