import { z } from 'zod';

/** Docker build args often pass "" for unset optional URLs — treat as undefined. */
const optionalUrl = z.preprocess((value) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}, z.string().url().optional());

/** `.env.example` leaves optional secrets as `KEY=` — treat as undefined, not invalid. */
function optionalNonemptyString<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }, schema);
}

export const envSchema = z.object({
  TWENTY_API_URL: z.string().url(),
  TWENTY_API_KEY: z.string().min(10),
  TWENTY_METADATA_URL: optionalUrl,
  TWENTY_AUTH_ORIGIN: optionalUrl,
  NEXTAUTH_URL: optionalUrl,
  NEXTAUTH_SECRET: z.string().min(16, 'NEXTAUTH_SECRET must be at least 16 characters'),
  N8N_WEBHOOK_URL: z.string().url().optional().or(z.literal('')),
  N8N_WEBHOOK_SECRET: optionalNonemptyString(z.string().min(16).optional()),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().optional(),
  NEXT_PUBLIC_APP_URL: optionalUrl,
  VAPID_PUBLIC_KEY: optionalNonemptyString(z.string().min(10).optional()),
  VAPID_PRIVATE_KEY: optionalNonemptyString(z.string().min(10).optional()),
  PUBLIC_LINK_SECRET: optionalNonemptyString(z.string().min(16).optional()),
  PUBLIC_LINK_TTL_DAYS: z.coerce.number().int().positive().optional(),
  VOICE_PROVIDER: z.preprocess((value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim().toLowerCase();
    if (trimmed === '' || (trimmed !== 'openai' && trimmed !== 'google')) return undefined;
    return trimmed;
  }, z.enum(['openai', 'google']).optional()),
  OPENAI_API_KEY: optionalNonemptyString(z.string().min(1).optional()),
  GOOGLE_SPEECH_API_KEY: optionalNonemptyString(z.string().min(1).optional()),
});

const isServer = typeof window === 'undefined';

export const env = envSchema.parse({
  TWENTY_API_URL: isServer ? process.env.TWENTY_API_URL : 'https://api.twenty.com', // Placeholder for client
  TWENTY_API_KEY: isServer ? process.env.TWENTY_API_KEY : 'client-side-placeholder-key', // Placeholder for client
  TWENTY_METADATA_URL: isServer ? process.env.TWENTY_METADATA_URL : undefined,
  TWENTY_AUTH_ORIGIN: isServer ? process.env.TWENTY_AUTH_ORIGIN : undefined,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  NEXTAUTH_SECRET: isServer ? process.env.NEXTAUTH_SECRET : 'client-side-not-used',
  N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL,
  N8N_WEBHOOK_SECRET: isServer ? process.env.N8N_WEBHOOK_SECRET : undefined,
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY,
  PUBLIC_LINK_SECRET: process.env.PUBLIC_LINK_SECRET,
  PUBLIC_LINK_TTL_DAYS: process.env.PUBLIC_LINK_TTL_DAYS,
  VOICE_PROVIDER: isServer ? process.env.VOICE_PROVIDER : undefined,
  OPENAI_API_KEY: isServer ? process.env.OPENAI_API_KEY : undefined,
  GOOGLE_SPEECH_API_KEY: isServer ? process.env.GOOGLE_SPEECH_API_KEY : undefined,
});

export type Env = z.infer<typeof envSchema>;

