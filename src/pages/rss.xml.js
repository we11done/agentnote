import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../site';
import { byDateDesc } from '../utils';

export async function GET(context) {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(byDateDesc);
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const site = new URL(base, context.site);
  return rss({
    title: SITE.name,
    description: SITE.description,
    site,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: `posts/${p.id}/`,
      categories: p.data.tags,
    })),
    customData: '<language>ko-kr</language>',
  });
}
