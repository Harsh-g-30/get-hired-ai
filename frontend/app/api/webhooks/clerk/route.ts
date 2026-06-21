import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET
  if (!secret) return new Response('Missing secret', { status: 500 })

  const h = await headers()
  const svixHeaders = {
    'svix-id':        h.get('svix-id') ?? '',
    'svix-timestamp': h.get('svix-timestamp') ?? '',
    'svix-signature': h.get('svix-signature') ?? '',
  }

  let evt: WebhookEvent
  try {
    evt = new Webhook(secret).verify(JSON.stringify(await req.json()), svixHeaders) as WebhookEvent
  } catch {
    return new Response('Bad signature', { status: 400 })
  }

  const sb = supabaseAdmin()

  if (evt.type === 'user.created' || evt.type === 'user.updated') {
    const { id, email_addresses, first_name, last_name, image_url, public_metadata } = evt.data
    await sb.from('profiles').upsert({
      clerk_user_id: id,
      email:         email_addresses[0]?.email_address ?? '',
      full_name:     [first_name, last_name].filter(Boolean).join(' ') || null,
      avatar_url:    image_url ?? null,
      role:          (public_metadata?.role as string) ?? 'student',
      updated_at:    new Date().toISOString(),
    }, { onConflict: 'clerk_user_id' })
  }

  if (evt.type === 'user.deleted') {
    await sb.from('profiles').delete().eq('clerk_user_id', evt.data.id!)
  }

  return new Response('OK')
}