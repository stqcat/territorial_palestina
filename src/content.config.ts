import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const brands = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brands' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      sector: z.string(),
      summary: z.string(),
      alternatives: z.array(z.string()).default([]),
      sources: z
        .array(z.object({ title: z.string(), url: z.string().url() }))
        .default([]),
      // A dedicated boycott campaign, shown as a linked logo beside the text.
      campaign: z
        .object({ name: z.string(), url: z.string().url(), logo: image() })
        .optional(),
    }),
});

const organizations = defineCollection({
  loader: file('./src/content/organizations.json'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      url: z.string().url().optional(),
      logo: image().optional(),
    }),
});

const materials = defineCollection({
  loader: file('./src/content/materials.json'),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        kind: z.enum(['poster', 'leaflet', 'stickers', 'banner', 'campaign']),
        description: z.string(),
        // Served as a static file from public/, so the download URL is stable.
        file: z.string().startsWith('/materials/').optional(),
        // Another campaign's materials page, used instead of a file.
        link: z.string().url().optional(),
        // Shown next to the download link, e.g. "PDF · A2" or the site's name.
        format: z.string(),
        preview: image(),
        order: z.number(),
      })
      .refine((data) => Boolean(data.file) !== Boolean(data.link), {
        message: 'A material needs either a file or a link, not both',
      }),
});

export const collections = { brands, organizations, materials };
