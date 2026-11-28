// 代理哔哩哔哩用户卡片接口，返回昵称和头像地址（主页页头实时显示用）。
// B 站接口不允许浏览器跨域调用，所以由 Netlify 在服务端转发。
// 访问：/api/bilibili（默认作者）或 /api/bilibili?mid=数字
const DEFAULT_MID = '27619688'

export default async (req) => {
  const mid = new URL(req.url).searchParams.get('mid') || DEFAULT_MID
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  }
  if (!/^\d{1,12}$/.test(mid)) {
    return new Response(JSON.stringify({ error: 'mid 无效' }), { status: 400, headers })
  }
  try {
    const res = await fetch(`https://api.bilibili.com/x/web-interface/card?mid=${mid}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
        Referer: 'https://www.bilibili.com/',
      },
    })
    const body = await res.json()
    const card = body?.data?.card
    if (body.code !== 0 || !card?.face) throw new Error(body.message || '接口没有返回头像')
    return new Response(JSON.stringify({
      mid,
      name: card.name,
      face: card.face.replace(/^http:/, 'https:'),
    }), {
      headers: {
        ...headers,
        'Cache-Control': 'public, max-age=600',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), { status: 502, headers })
  }
}

export const config = { path: '/api/bilibili' }
