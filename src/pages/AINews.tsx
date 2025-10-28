import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowLeft, Brain, Zap, Play, Square } from 'lucide-react';
import { AINewsDashboard } from '../components/AINewsDashboard';
import { AIPerformanceDashboard } from '../components/AIPerformanceDashboard';
import { NavigationHeader } from '../components/NavigationHeader';
import { aiSystemOrchestrator } from '../lib/ai-system-orchestrator';
import { t } from '../lib/translations';

export default function AINews() {
  const navigate = useNavigate();
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    updateStatus();

    const statusInterval = setInterval(updateStatus, 5000);
    return () => clearInterval(statusInterval);
  }, []);

  const updateStatus = () => {
    const status = aiSystemOrchestrator.getStatus();
    setSystemStatus(status);
  };

  const startSystem = async () => {
    setIsInitializing(true);
    try {
      await aiSystemOrchestrator.initialize();
      updateStatus();
    } catch (error) {
      console.error('Error starting system:', error);
    } finally {
      setIsInitializing(false);
    }
  };

  const stopSystem = () => {
    aiSystemOrchestrator.shutdown();
    updateStatus();
  };

  return (
    <>
      <NavigationHeader />
      <div className="p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              🤖 {t.news.title} & Self-Learning System
            </h1>
          </div>

        <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                  <Brain className="h-6 w-6 text-blue-600" />
                  {t.news.aiSystemStatus}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                  {t.news.selfLearningDescription}
                </p>
                {systemStatus && (
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${systemStatus.isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                      <span className="font-medium">
                        {systemStatus.isRunning ? t.news.active : t.news.stopped}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <span>{t.news.services}: {Object.values(systemStatus.services).filter(s => s === 'active').length}/4</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {!systemStatus?.isRunning ? (
                  <Button
                    onClick={startSystem}
                    disabled={isInitializing}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isInitializing ? (
                      <>
                        <Brain className="h-4 w-4 mr-2 animate-pulse" />
                        {t.news.initializing}
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        {t.news.startAISystem}
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={stopSystem}
                    variant="outline"
                    className="border-red-500 text-red-500 hover:bg-red-50"
                  >
                    <Square className="h-4 w-4 mr-2" />
                    {t.news.stopSystem}
                  </Button>
                )}
                <Button
                  onClick={() => aiSystemOrchestrator.triggerManualAnalysis()}
                  variant="outline"
                  disabled={!systemStatus?.isRunning}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {t.news.manualTrigger}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 mb-6">
          <AINewsDashboard />
        </div>

        <div className="grid grid-cols-1 gap-6">
          <AIPerformanceDashboard />
        </div>

        <Card className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200">
          <CardContent className="p-6">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Brain className="h-5 w-5 text-yellow-600" />
              {t.news.howItWorks}
            </h3>
            <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-600">1.</span>
                <span dangerouslySetInnerHTML={{ __html: t.news.step1 }} />
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-green-600">2.</span>
                <span dangerouslySetInnerHTML={{ __html: t.news.step2 }} />
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-purple-600">3.</span>
                <span dangerouslySetInnerHTML={{ __html: t.news.step3 }} />
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-orange-600">4.</span>
                <span dangerouslySetInnerHTML={{ __html: t.news.step4 }} />
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-red-600">5.</span>
                <span dangerouslySetInnerHTML={{ __html: t.news.step5 }} />
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-pink-600">6.</span>
                <span dangerouslySetInnerHTML={{ __html: t.news.step6 }} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </>
  );
}
