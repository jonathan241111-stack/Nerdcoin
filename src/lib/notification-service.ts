import { supabase, CryptoNews } from './supabase';

export class NotificationService {
  private hasPermission = false;
  private notificationQueue: CryptoNews[] = [];

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('Browser ondersteunt geen notificaties');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.hasPermission = true;
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.hasPermission = permission === 'granted';
      return this.hasPermission;
    }

    return false;
  }

  async showNotification(news: CryptoNews) {
    if (!this.hasPermission) {
      const granted = await this.requestPermission();
      if (!granted) return;
    }

    try {
      const icon = this.getCryptoIcon(news.crypto_symbol);
      const badge = '/favicon.png';

      const notification = new Notification(news.title, {
        body: news.ai_summary || news.description || '',
        icon: icon,
        badge: badge,
        tag: news.id,
        requireInteraction: news.category === 'breaking',
        data: {
          url: news.url,
          newsId: news.id,
          crypto: news.crypto_symbol
        }
      });

      notification.onclick = () => {
        window.focus();
        window.open(news.url, '_blank');
        notification.close();
      };

      if ('vibrate' in navigator) {
        if (news.category === 'breaking') {
          navigator.vibrate([200, 100, 200]);
        } else {
          navigator.vibrate(200);
        }
      }

      const audio = new Audio();
      if (news.category === 'breaking') {
        audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjGH0fPTgjMGHm7A7+OZSA0PV6vn77BdGAg+ltryxnMpBSh+zPDajzsIGGS57OihUBELTKXh8bllHAU2jdXzzn0vBSJ1xe/glEILElyx6+6mVBELSKDf87pnHwU0iM/z1oQ1Bhxps+7mnEoOD1Kn5O+xXxgIP5HY88h2KwUme8rx3I46CRdjuuvjn00QC0ul4PK8aB8GM4nP89OCMwYfaq/t56FOEAtIouDyvGkfBTSIzvPWgzUGHmq07OWcTQ4PUqXj8bJgGgg+kNbzyXYrBSZ6yPHajjkKGGG56+OeTREMSaLg8r1oIAQzhM7z1oM1Bh5qr+zmnEsPEFCm5O+yYRsJPZDV88p3KwUmesjx2o46CRhguen';
      } else {
        audio.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      }
      audio.volume = 0.3;
      audio.play().catch(() => {});

    } catch (error) {
      console.error('Notificatie fout:', error);
    }
  }

  private getCryptoIcon(symbol: string): string {
    const icons: Record<string, string> = {
      'BTC': '₿',
      'ETH': 'Ξ',
      'SOL': '◎',
      'XRP': '✕',
      'ADA': '₳'
    };
    return icons[symbol] || '📊';
  }

  async monitorBreakingNews() {
    const channel = supabase
      .channel('breaking-news')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'crypto_news',
          filter: 'category=eq.breaking'
        },
        (payload) => {
          const news = payload.new as CryptoNews;
          console.log('🚨 BREAKING NEWS:', news.title);
          this.showNotification(news);
        }
      )
      .subscribe();

    console.log('👂 Listening for breaking news...');
    return channel;
  }

  async getUserPreferences(userId: string) {
    const { data, error } = await supabase
      .from('user_news_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching preferences:', error);
      return null;
    }

    return data;
  }

  async updateUserPreferences(userId: string, preferences: any) {
    const { data: existing } = await supabase
      .from('user_news_preferences')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('user_news_preferences')
        .update(preferences)
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating preferences:', error);
        return false;
      }
    } else {
      const { error } = await supabase
        .from('user_news_preferences')
        .insert({
          user_id: userId,
          ...preferences
        });

      if (error) {
        console.error('Error creating preferences:', error);
        return false;
      }
    }

    return true;
  }

  isInQuietHours(preferences: any): boolean {
    if (!preferences?.quiet_hours_start || !preferences?.quiet_hours_end) {
      return false;
    }

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const [startHour, startMin] = preferences.quiet_hours_start.split(':').map(Number);
    const [endHour, endMin] = preferences.quiet_hours_end.split(':').map(Number);

    const quietStart = startHour * 60 + startMin;
    const quietEnd = endHour * 60 + endMin;

    if (quietStart < quietEnd) {
      return currentTime >= quietStart && currentTime <= quietEnd;
    } else {
      return currentTime >= quietStart || currentTime <= quietEnd;
    }
  }

  async shouldNotifyUser(news: CryptoNews, userId?: string): Promise<boolean> {
    if (!userId) return true;

    const prefs = await this.getUserPreferences(userId);

    if (!prefs?.notification_enabled) {
      return false;
    }

    if (this.isInQuietHours(prefs)) {
      return false;
    }

    if (prefs.alert_threshold === 'breaking' && news.category !== 'breaking') {
      return false;
    }

    if (prefs.alert_threshold === 'important' && news.category === 'regular') {
      return false;
    }

    if (prefs.preferred_cryptos && prefs.preferred_cryptos.length > 0) {
      if (!prefs.preferred_cryptos.includes(news.crypto_symbol)) {
        return false;
      }
    }

    if (prefs.preferred_sources && prefs.preferred_sources.length > 0) {
      if (!prefs.preferred_sources.includes(news.source)) {
        return false;
      }
    }

    return true;
  }

  async testNotification() {
    const testNews: CryptoNews = {
      id: 'test',
      title: '🚨 TEST: Bitcoin bereikt nieuwe all-time high!',
      description: 'Dit is een test notificatie om te controleren of je systeem correct werkt.',
      content: null,
      source: 'Test System',
      url: 'https://example.com',
      published_at: new Date().toISOString(),
      fetched_at: new Date().toISOString(),
      crypto_symbol: 'BTC',
      sentiment: 'positive',
      impact_score: 100,
      category: 'breaking',
      ai_summary: 'Test notificatie om je alert systeem te testen.',
      keywords: ['test'],
      created_at: new Date().toISOString()
    };

    await this.showNotification(testNews);
  }
}

export const notificationService = new NotificationService();
