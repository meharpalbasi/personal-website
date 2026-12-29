import RSS from 'rss';

import type { Note } from './notesApi';

export function rssFeed(notes: Note[]) {
  const site = process.env.NEXT_PUBLIC_URL as string;
  const feed = new RSS({
    title: 'Meharpal Basi',
    site_url: site,
    feed_url: `${site}/rss.xml`,
  });

  notes.forEach((note) => {
    feed.item({
      title: note.title,
      url: `${site}/notes/${note.slug}`,
      date: note.publishedAt,
      description: note.description,
    });
  });

  return feed.xml({ indent: true });
}
