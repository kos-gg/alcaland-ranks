import { parseWowheadItem } from '../src/games/wow/wowhead-item.ts';

const json = (status: number, body: unknown, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

const fromXml = (xml: string) => {
  const item = parseWowheadItem(xml);
  return item
    ? json(200, item, {
        'Cache-Control': 'public, max-age=86400',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=31536000',
      })
    : json(
        404,
        { error: 'Item not found' },
        {
          'Cache-Control': 'public, max-age=86400',
          'Vercel-CDN-Cache-Control': 'public, s-maxage=86400',
        },
      );
};

const lookUp = async (env: string, itemId: string) => {
  // Wowhead answers 403 to a full browser user agent and to none at all.
  const wowhead = await fetch(`https://www.wowhead.com/${env}/item=${itemId}&xml`, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  return wowhead.status === 200
    ? fromXml(await wowhead.text())
    : json(502, { error: `Wowhead answered ${wowhead.status}` }, { 'Cache-Control': 'no-store' });
};

/**
 * An item's display and inventory slot, looked up on Wowhead and cached on Vercel's CDN.
 * vercel.json rewrites /wowhead-item/{env}/{itemId} here.
 */
export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const env = query.get('env') ?? '';
  const itemId = query.get('itemId') ?? '';
  return /^(classic|tbc|forever)$/.test(env) && /^\d+$/.test(itemId)
    ? lookUp(env, itemId)
    : json(400, { error: 'Expected /wowhead-item/{classic|tbc|forever}/{itemId}' }, {});
}
