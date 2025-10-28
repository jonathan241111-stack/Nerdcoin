import { supabase } from './supabase';

const LOCAL_STORAGE_KEY = 'crypto_news_read_items';

export interface NewsInteraction {
  newsId: string;
  action: 'viewed' | 'dismissed' | 'marked_useful' | 'marked_not_useful';
  timestamp: string;
}

class NewsTrackingService {
  private readNewsIds: Set<string> = new Set();
  private initialized = false;

  async initialize() {
    if (this.initialized) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        await this.loadFromDatabase(user.id);
      } else {
        this.loadFromLocalStorage();
      }

      this.initialized = true;
    } catch (error) {
      console.error('Error initializing news tracking:', error);
      this.loadFromLocalStorage();
      this.initialized = true;
    }
  }

  private async loadFromDatabase(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_news_interactions')
        .select('news_id')
        .eq('user_id', userId)
        .eq('action', 'viewed');

      if (error) throw error;

      this.readNewsIds = new Set(data?.map(item => item.news_id).filter(Boolean) || []);
    } catch (error) {
      console.error('Error loading from database:', error);
      this.loadFromLocalStorage();
    }
  }

  private loadFromLocalStorage() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const items = JSON.parse(stored) as string[];
        this.readNewsIds = new Set(items);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }

  private saveToLocalStorage() {
    try {
      const items = Array.from(this.readNewsIds);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  async markAsRead(newsId: string) {
    if (!this.initialized) {
      await this.initialize();
    }

    this.readNewsIds.add(newsId);
    this.saveToLocalStorage();

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { error } = await supabase
          .from('user_news_interactions')
          .upsert({
            user_id: user.id,
            news_id: newsId,
            action: 'viewed',
            interaction_time: new Date().toISOString()
          }, {
            onConflict: 'user_id,news_id,action',
            ignoreDuplicates: false
          });

        if (error) {
          console.error('Error saving to database:', error);
        }
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  }

  async markAsUnread(newsId: string) {
    if (!this.initialized) {
      await this.initialize();
    }

    this.readNewsIds.delete(newsId);
    this.saveToLocalStorage();

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { error } = await supabase
          .from('user_news_interactions')
          .delete()
          .eq('user_id', user.id)
          .eq('news_id', newsId)
          .eq('action', 'viewed');

        if (error) {
          console.error('Error removing from database:', error);
        }
      }
    } catch (error) {
      console.error('Error marking as unread:', error);
    }
  }

  isRead(newsId: string): boolean {
    return this.readNewsIds.has(newsId);
  }

  getReadNewsIds(): string[] {
    return Array.from(this.readNewsIds);
  }

  async clearAll() {
    this.readNewsIds.clear();
    this.saveToLocalStorage();

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { error } = await supabase
          .from('user_news_interactions')
          .delete()
          .eq('user_id', user.id)
          .eq('action', 'viewed');

        if (error) {
          console.error('Error clearing database:', error);
        }
      }
    } catch (error) {
      console.error('Error clearing all:', error);
    }
  }
}

export const newsTrackingService = new NewsTrackingService();
