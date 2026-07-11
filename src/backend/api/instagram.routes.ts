import { Router } from 'express';
import { instagramService } from '../infrastructure/instagram/instagram.service';
import { commentRepository } from '../infrastructure/instagram/comment.repository';
import { commentAnalyzerService } from '../application/services/comment-analyzer.service';

const router = Router();

// Store access token per session/user in memory for this prototype
let sessionAccessToken: string | null = null;

router.post('/auth', (req, res) => {
  const { accessToken } = req.body;
  if (accessToken) {
    sessionAccessToken = accessToken;
    res.json({ success: true, message: 'Authenticated' });
  } else {
    res.status(400).json({ error: 'No access token provided' });
  }
});

router.get('/status', (req, res) => {
  res.json({ isAuthenticated: !!sessionAccessToken });
});

router.post('/logout', (req, res) => {
  sessionAccessToken = null;
  res.json({ success: true });
});

router.get('/posts', async (req, res) => {
  try {
    // If not authenticated, we'll pass 'mock_token' to show demo functionality
    const token = sessionAccessToken || 'mock_token';
    const posts = await instagramService.getPosts(token);
    res.json(posts);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/posts/:postId/sync', async (req, res) => {
  try {
    const token = sessionAccessToken || 'mock_token';
    const count = await instagramService.fetchAndStoreComments(req.params.postId, token);
    res.json({ success: true, fetchedCount: count });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/posts/:postId/comments', async (req, res) => {
  try {
    const comments = await commentRepository.getCommentsByPost(req.params.postId);
    res.json(comments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/posts/:postId/process', async (req, res) => {
  try {
    const totalToProcess = await commentAnalyzerService.processCommentsBatch(req.params.postId, 10);
    res.json({ success: true, totalToProcess });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/posts/:postId/process-status', (req, res) => {
  const state = commentAnalyzerService.processingState[req.params.postId];
  if (!state) {
    return res.json({ isRunning: false, total: 0, processed: 0, progress: 0 });
  }
  
  const progress = state.total === 0 ? 0 : Math.round((state.processed / state.total) * 100);
  res.json({
    isRunning: state.isRunning,
    total: state.total,
    processed: state.processed,
    progress
  });
});

router.get('/posts/:postId/analytics', async (req, res) => {
  try {
    const analytics = await commentRepository.getAnalytics(req.params.postId);
    res.json(analytics || { processedCount: 0 });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
