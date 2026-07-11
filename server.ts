import express from 'express';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { CronScheduler } from './src/backend/infrastructure/scheduler/cron.adapter';
import { GenerateCampaignUseCase } from './src/backend/application/use-cases/generate-campaign';
import { OpenRouterAdapter } from './src/backend/infrastructure/ai/openrouter.adapter';
import { ImageGeneratorAdapter } from './src/backend/infrastructure/tools/image.adapter';
import { TelegramAdapter } from './src/backend/infrastructure/tools/telegram.adapter';
import { WorkspaceAdapter } from './src/backend/infrastructure/workspace/workspace.adapter';
import { FileAdapter } from './src/backend/infrastructure/file/file.adapter';
import { IngestFileUseCase } from './src/backend/application/use-cases/ingest-file';
import instagramRoutes from './src/backend/api/instagram.routes';

async function startServer() {
  const app = express();
  const PORT = 3000;
  app.use(express.json());

  // Clean Architecture Dependency Injection Setup
  const aiService = new OpenRouterAdapter();
  const imageTool = new ImageGeneratorAdapter();
  const messagingTool = new TelegramAdapter();
  const workspaceService = new WorkspaceAdapter();
  const fileAdapter = new FileAdapter();

  const generateCampaignUseCase = new GenerateCampaignUseCase(
    aiService,
    imageTool,
    messagingTool,
    workspaceService
  );

  const ingestFileUseCase = new IngestFileUseCase(
    aiService,
    workspaceService,
    fileAdapter
  );

  // Initialize background jobs (Scheduler Module)
  const scheduler = new CronScheduler(generateCampaignUseCase);
  scheduler.start();

  app.use('/api/instagram', instagramRoutes);

  // Settings Endpoints
  const { configService } = await import('./src/backend/infrastructure/config/config.service');
  const { workspaceDB } = await import('./src/backend/infrastructure/workspace/workspace.db');
  
  app.get('/api/settings', (req, res) => {
    res.json(configService.getConfig());
  });

  app.post('/api/settings', async (req, res) => {
    try {
      await configService.saveConfig(req.body);
      res.json({ success: true, config: configService.getConfig() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Workspace Endpoints
  const upload = multer({ storage: multer.memoryStorage() });

  // Scheduler Endpoints
  const { schedulerDB } = await import('./src/backend/infrastructure/scheduler/scheduler.db');
  const { simulationEmitter } = await import('./src/backend/infrastructure/events/simulation-emitter');

  app.get('/api/simulation/logs', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders(); // flush the headers to establish SSE

    const logListener = (data: any) => {
      res.write(`event: log\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const artifactListener = (data: any) => {
      res.write(`event: artifact\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const approvalListener = (data: any) => {
      res.write(`event: pending_image_approval\ndata: ${JSON.stringify(data)}\n\n`);
    };

    simulationEmitter.on('log', logListener);
    simulationEmitter.on('artifact', artifactListener);
    simulationEmitter.on('pending_image_approval', approvalListener);

    req.on('close', () => {
      simulationEmitter.off('log', logListener);
      simulationEmitter.off('artifact', artifactListener);
      simulationEmitter.off('pending_image_approval', approvalListener);
    });
  });

  app.post('/api/simulation/approve-image', (req, res) => {
    const { scheduleId, approved } = req.body;
    simulationEmitter.emit('resolve_image_approval', { scheduleId, approved });
    res.json({ success: true });
  });

  app.get('/api/schedules', async (req, res) => {
    res.json(await schedulerDB.getSchedules());
  });

  app.post('/api/schedules', async (req, res) => {
    res.json(await schedulerDB.createSchedule(req.body));
  });

  app.put('/api/schedules/:id', async (req, res) => {
    res.json(await schedulerDB.updateSchedule(req.params.id, req.body));
  });

  app.delete('/api/schedules/:id', async (req, res) => {
    await schedulerDB.deleteSchedule(req.params.id);
    res.json({ success: true });
  });

  app.post('/api/schedules/:id/simulate', async (req, res) => {
    const schedules = await schedulerDB.getSchedules();
    const schedule = schedules.find(s => s.id === req.params.id);
    if (!schedule) return res.status(404).json({ error: 'Schedule not found' });
    
    // Non-blocking trigger
    generateCampaignUseCase.execute(schedule).catch(e => console.error(e));
    res.json({ success: true, message: 'Simulation triggered' });
  });

  app.post('/api/workspace/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    try {
      const folderId = req.body.folder_id || null;
      // 1-5 runs in the background (or synchronously, depending on design. We'll await it for now)
      const fileRecord = await ingestFileUseCase.execute(
        folderId,
        req.file.originalname,
        req.file.mimetype,
        req.file.buffer
      );
      res.json(fileRecord);
    } catch (err: any) {
      console.error('[Upload Endpoint]', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/workspace/folders', async (req, res) => {
    try { res.json(await workspaceDB.getFolders()); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.post('/api/workspace/folders', async (req, res) => {
    try { res.json(await workspaceDB.createFolder(req.body)); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.put('/api/workspace/folders/:id', async (req, res) => {
    try { res.json(await workspaceDB.updateFolder(req.params.id, req.body)); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.delete('/api/workspace/folders/:id', async (req, res) => {
    try { await workspaceDB.deleteFolder(req.params.id); res.json({ success: true }); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.get('/api/workspace/files', async (req, res) => {
    try { res.json(await workspaceDB.getFiles()); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.post('/api/workspace/files', async (req, res) => {
    try { res.json(await workspaceDB.createFile(req.body)); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.put('/api/workspace/files/:id', async (req, res) => {
    try { res.json(await workspaceDB.updateFile(req.params.id, req.body)); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.delete('/api/workspace/files/:id', async (req, res) => {
    try { await workspaceDB.deleteFile(req.params.id); res.json({ success: true }); } catch(e:any) { res.status(500).json({error: e.message}); }
  });

  app.get('/api/workspace/backup', async (req, res) => {
    try {
      const folders = await workspaceDB.getFolders();
      const files = await workspaceDB.getFiles();
      res.json({
        folders,
        files,
        timestamp: new Date().toISOString()
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/workspace/restore', async (req, res) => {
    try {
      // Very naive restore, would need proper diff/merge in production
      res.json({ success: true, message: "Restore process executed (mock)" });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Routes (Isolated from UI)
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', schedulerReady: scheduler.isReady() });
  });

  // Vite integration for SPA frontend (if UI is needed later, though backend-only focus)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Content Agent OS running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
