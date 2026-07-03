import cron from 'node-cron';
import { GenerateCampaignUseCase } from '../../application/use-cases/generate-campaign';

/**
 * Infrastructure implementation for the background job scheduler.
 * Uses node-cron to trigger the core use cases.
 */
export class CronScheduler {
  private ready = false;

  constructor(private readonly generateCampaignUseCase: GenerateCampaignUseCase) {}

  start() {
    console.log('[CronScheduler] Initializing AI background jobs...');

    // Run every day at 8:00 AM
    cron.schedule('0 8 * * *', async () => {
      console.log('[CronScheduler] Triggering scheduled political campaign generation...');
      await this.generateCampaignUseCase.execute();
    });

    this.ready = true;
    console.log('[CronScheduler] Jobs scheduled successfully.');
    
    // Simulate first run immediately for prototyping
    setTimeout(() => {
      console.log('[CronScheduler] Simulating first immediate run for testing...');
      this.generateCampaignUseCase.execute().catch(console.error);
    }, 5000);
  }

  isReady() {
    return this.ready;
  }
}
