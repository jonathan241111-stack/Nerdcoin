import { newsAggregator } from './realtime-news-aggregator';
import { aiNewsAnalyzer } from './ai-news-analyzer';
import { selfLearningEngine } from './self-learning-engine';
import { notificationService } from './notification-service';

class AISystemOrchestrator {
  private isRunning = false;
  private analysisInterval: NodeJS.Timeout | null = null;

  async initialize() {
    if (this.isRunning) {
      console.log('⚠️ AI System already running');
      return;
    }

    console.log('🚀 Initializing AI Self-Learning System...');

    try {
      await newsAggregator.start(30);
      console.log('✅ News aggregator started');

      this.analysisInterval = setInterval(async () => {
        await aiNewsAnalyzer.analyzeUnprocessedNews();
      }, 60000);
      console.log('✅ AI analyzer started');

      await selfLearningEngine.startContinuousLearning(60);
      console.log('✅ Self-learning engine started');

      await notificationService.monitorBreakingNews();
      console.log('✅ Notification service monitoring');

      this.isRunning = true;

      console.log('🎉 AI System fully operational!');
      console.log('📰 Real-time nieuws wordt elke 30 seconden opgehaald');
      console.log('🤖 AI analyseert nieuws elke minuut');
      console.log('🧠 Self-learning evalueert voorspellingen elk uur');
      console.log('🔔 Breaking news alerts zijn actief');

    } catch (error) {
      console.error('❌ Error initializing AI system:', error);
      this.shutdown();
    }
  }

  shutdown() {
    console.log('⏹️ Shutting down AI System...');

    newsAggregator.stop();
    selfLearningEngine.stop();

    if (this.analysisInterval) {
      clearInterval(this.analysisInterval);
      this.analysisInterval = null;
    }

    this.isRunning = false;

    console.log('✅ AI System shut down');
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      services: {
        newsAggregator: newsAggregator ? 'active' : 'inactive',
        aiAnalyzer: this.analysisInterval ? 'active' : 'inactive',
        selfLearning: this.isRunning ? 'active' : 'inactive',
        notifications: 'active'
      }
    };
  }

  async triggerManualAnalysis() {
    console.log('🔄 Manual analysis triggered...');
    await aiNewsAnalyzer.analyzeUnprocessedNews();
    await selfLearningEngine.evaluateAndLearn();
    console.log('✅ Manual analysis complete');
  }
}

export const aiSystemOrchestrator = new AISystemOrchestrator();

if (typeof window !== 'undefined') {
  (window as any).aiSystem = aiSystemOrchestrator;
  console.log('💡 AI System available at window.aiSystem');
  console.log('   Commands:');
  console.log('   - window.aiSystem.initialize()');
  console.log('   - window.aiSystem.shutdown()');
  console.log('   - window.aiSystem.getStatus()');
  console.log('   - window.aiSystem.triggerManualAnalysis()');
}
