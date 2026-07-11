import { config } from 'dotenv';
config({ path: '.env.local' });
import { WorkspaceAdapter } from './src/backend/infrastructure/workspace/workspace.adapter';
import { GenerateCampaignUseCase } from './src/backend/application/use-cases/generate-campaign';
import { OpenRouterAdapter } from './src/backend/infrastructure/ai/openrouter.adapter';
import { ImageGeneratorAdapter } from './src/backend/infrastructure/tools/image.adapter';
import { TelegramAdapter } from './src/backend/infrastructure/tools/telegram.adapter';

async function run() {
  const workspaceAdapter = new WorkspaceAdapter();
  const aiService = new OpenRouterAdapter();
  const imageTool = new ImageGeneratorAdapter();
  const messagingTool = new TelegramAdapter();

  const useCase = new GenerateCampaignUseCase(aiService, imageTool, messagingTool, workspaceAdapter);

  try {
    console.log("Generating campaign...");
    const result = await useCase.execute({
      id: 'test-schedule-1',
      date: '2026-08-17',
      time: '09:00',
      repeat: 'none',
      campaignType: 'Indonesian Independence Day 2026',
      workspaceId: '00000000-0000-4000-8000-000000000001',
      prompt: 'Create a campaign.'
    });
    console.log("Success:", result);
  } catch (error: any) {
    console.error("Error:", error.message);
  }
}

run();
