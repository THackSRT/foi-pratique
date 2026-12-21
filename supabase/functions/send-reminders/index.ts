// Envoie les notifications push arrivées à échéance. Lancée chaque minute (voir README, « Notifications »).
// Secrets requis (supabase secrets set …) : VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET.
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis par Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

/** Une notification manquée depuis plus longtemps que cela n'a plus de sens : elle est abandonnée. */
const MAX_LATE_MS = 15 * 60 * 1000;
const BATCH = 200;

Deno.serve(async (req) => {
  // Seul le planificateur connaît ce secret : la fonction n'est pas appelable par n'importe qui.
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || req.headers.get('x-cron-secret') !== secret) return new Response('forbidden', { status: 403 });

  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  const subject = Deno.env.get('VAPID_SUBJECT');
  if (!publicKey || !privateKey || !subject) return new Response('vapid manquant', { status: 500 });
  webpush.setVapidDetails(subject, publicKey, privateKey);

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  const now = new Date();
  const since = new Date(now.getTime() - MAX_LATE_MS).toISOString();

  // Trop en retard : abandonné pour ne pas réveiller quelqu'un avec une notification périmée.
  await db.from('push_agenda').update({ sent_at: now.toISOString() }).is('sent_at', null).lt('at', since);

  const { data: due, error } = await db
    .from('push_agenda')
    .select('user_id, endpoint, tag, title, body, path')
    .is('sent_at', null)
    .lte('at', now.toISOString())
    .gte('at', since)
    .limit(BATCH);
  if (error) return new Response(error.message, { status: 500 });
  if (!due?.length) return Response.json({ sent: 0 });

  const { data: subs } = await db
    .from('push_subscriptions')
    .select('user_id, endpoint, p256dh, auth')
    .in('endpoint', [...new Set(due.map((d) => d.endpoint))]);
  const byKey = new Map((subs ?? []).map((s) => [`${s.user_id}|${s.endpoint}`, s]));

  let sent = 0;
  let failed = 0;
  // Raison des échecs (code et réponse du service push), sans adresse d'abonnement :
  // visible dans net._http_response et les journaux de la fonction.
  const errors: { status: number | null; service: string; reason: string }[] = [];
  for (const item of due) {
    const sub = byKey.get(`${item.user_id}|${item.endpoint}`);
    // Marqué avant l'envoi : mieux vaut en manquer une que la répéter à chaque minute.
    await db
      .from('push_agenda')
      .update({ sent_at: now.toISOString() })
      .eq('user_id', item.user_id)
      .eq('endpoint', item.endpoint)
      .eq('tag', item.tag);
    if (!sub) continue;
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify({ title: item.title, body: item.body, path: item.path, tag: item.tag }),
        { TTL: 600, urgency: 'high' },
      );
      sent++;
    } catch (e) {
      failed++;
      const err = e as { statusCode?: number; body?: string; message?: string };
      const status = err.statusCode;
      const failure = {
        status: status ?? null,
        service: new URL(sub.endpoint).host,
        reason: String(err.body || err.message || '').slice(0, 200),
      };
      if (errors.length < 5) errors.push(failure);
      console.error('envoi push refusé', failure);
      // 404/410 : l'appareil s'est désabonné ou l'application a été retirée.
      if (status === 404 || status === 410) {
        await db.from('push_subscriptions').delete().eq('user_id', item.user_id).eq('endpoint', item.endpoint);
      }
    }
  }
  return Response.json(errors.length ? { due: due.length, sent, failed, errors } : { due: due.length, sent, failed });
});
