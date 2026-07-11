import crypto from 'crypto';
import { InstagramComment, commentRepository } from './comment.repository';

export class InstagramService {
  private mockPosts = [
    {
      id: 'post_123',
      caption: 'Thank you for the amazing support at the town hall yesterday! #Campaign2026',
      thumbnail_url: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800&q=80',
      timestamp: new Date().toISOString(),
      comments_count: 342
    },
    {
      id: 'post_456',
      caption: 'Let\'s talk about our new infrastructure plan. Better roads, better future.',
      thumbnail_url: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=800&q=80',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      comments_count: 856
    }
  ];

  async getPosts(accessToken: string) {
    if (accessToken === 'mock_token' || !accessToken) {
      return this.mockPosts;
    }

    try {
      // Real Instagram Graph API call
      const res = await fetch(`https://graph.facebook.com/v19.0/me/media?fields=id,caption,media_url,timestamp,comments_count&access_token=${accessToken}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      return data.data.map((p: any) => ({
        id: p.id,
        caption: p.caption,
        thumbnail_url: p.media_url,
        timestamp: p.timestamp,
        comments_count: p.comments_count
      }));
    } catch (e: any) {
      console.warn('[InstagramService] Falling back to mock posts due to error:', e.message);
      return this.mockPosts;
    }
  }

  async fetchAndStoreComments(postId: string, accessToken: string) {
    if (accessToken === 'mock_token' || !accessToken) {
      return this.generateMockComments(postId);
    }

    let url = `https://graph.facebook.com/v19.0/${postId}/comments?fields=id,text,timestamp,username,replies{id}&access_token=${accessToken}&limit=100`;
    let totalFetched = 0;

    try {
      while (url) {
        const res = await fetch(url);
        const data = await res.json();
        
        if (data.error) throw new Error(data.error.message);

        const comments: InstagramComment[] = data.data.map((c: any) => ({
          id: crypto.randomUUID(),
          instagram_comment_id: c.id,
          instagram_post_id: postId,
          username: c.username || 'unknown',
          text: c.text,
          timestamp: c.timestamp,
          parent_comment_id: null,
          reply_count: c.replies?.data?.length || 0,
          processed: false
        }));

        await commentRepository.saveComments(comments);
        totalFetched += comments.length;

        // Pagination
        url = data.paging?.next || null;
      }
      return totalFetched;
    } catch (e: any) {
      console.warn('[InstagramService] Falling back to mock comments due to error:', e.message);
      return this.generateMockComments(postId);
    }
  }

  private async generateMockComments(postId: string) {
    const mockData = [
      "You should improve healthcare.",
      "Please repair more roads in the south district.",
      "I hope your education policy includes teachers. We need better pay.",
      "Absolutely love the energy at the town hall!",
      "Not sure if I agree with the tax proposal, seems a bit much for small businesses.",
      "When does localized funding start?",
      "Can we get a response on the environmental concerns raised yesterday?",
      "Great leadership, fully support the campaign!",
      "I am very disappointed with the lack of details on the housing crisis.",
      "Are there any plans for public transportation improvements?",
      "Stop ignoring the agriculture sector!",
      "Best candidate we've had in years. Keep it up!",
      "You are corrupt and a liar.",
      "Let's focus on youth employment please.",
      "Is there a link to donate to the campaign?",
      "Very vague answers during the debate...",
      "We need more security in local neighborhoods.",
      "Thank you for visiting our community center.",
      "Taxes are already too high, we can't take another hike.",
      "Brilliant strategy, I agree 100%."
    ];

    const comments: InstagramComment[] = [];
    for (let i = 0; i < 50; i++) {
      const randomText = mockData[Math.floor(Math.random() * mockData.length)];
      comments.push({
        id: crypto.randomUUID(),
        instagram_comment_id: `mock_cmt_${postId}_${i}`,
        instagram_post_id: postId,
        username: `citizen_${Math.floor(Math.random() * 1000)}`,
        text: randomText + (Math.random() > 0.5 ? "!!" : ""),
        timestamp: new Date(Date.now() - Math.random() * 10000000).toISOString(),
        parent_comment_id: null,
        reply_count: Math.floor(Math.random() * 3),
        processed: false
      });
    }

    await commentRepository.saveComments(comments);
    return comments.length;
  }
}

export const instagramService = new InstagramService();
