const { PrismaClient } = require('@prisma/client')
const sharp = require('sharp')
const fs = require('node:fs/promises')
const path = require('node:path')
const { createHash } = require('node:crypto')
const posts = require('./life/seed-posts.json')

const database = new URL(process.env.DATABASE_URL || 'file:///missing')
if (database.hostname !== '127.0.0.1' || database.pathname !== '/portfolio_editorial') throw Error('This seed is restricted to the local portfolio_editorial database.')
const db = new PrismaClient()
const keys = posts.map(({ id }) => `life-journal-demo-${id.toLowerCase()}`)
const files = [
  ['330fef79db8cd889a6c713fa36154777.jpg', 'An illustrated group portrait against a red background'],
  ['7f18ff63caa9f6badc903b5437f9cfc3.jpg', 'A small group gathered indoors'],
  ['8185e072e2c912e26c60869ec6409a74.jpg', 'People exercising in an outdoor paved space'],
  ['a38666707ad14d6e63eda0913775c900.jpg', 'People stretching outdoors beside a lawn'],
  ['c457bdf99a2ff7b00afe2c49612f4301.jpg', 'The cream cover of the book Knife'],
  ['d3e3eb371c8195cfa91ce54034b311f8.jpg', 'A group gathered outdoors in low light'],
]
const destination = path.resolve('public/life-demo')
const source = process.argv[2]

async function run() {
  if (process.argv.includes('--cleanup')) {
    const result = await db.life.deleteMany({ where: { mockKey: { in: keys } } })
    console.log(`Removed ${result.count} Life demo records. Local assets remain available for reseeding.`)
    return
  }
  if (!source) throw Error('Provide the path to the local Life media folder.')
  const inputs = await Promise.all(files.map(async ([name, alt]) => ({ name, alt, bytes: await fs.readFile(path.join(source, name)) })))
  await fs.mkdir(destination, { recursive: true })
  const assets = await Promise.all(inputs.map(async ({ bytes, alt, name }) => {
    const id = createHash('sha256').update(bytes).digest('hex').slice(0, 20)
    const file = `${id}.webp`
    const { width, height } = await sharp(bytes).rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 83 }).toFile(path.join(destination, file))
    return { source: name, media: { id, url: `/life-demo/${file}`, alt, width, height } }
  }))
  const manifest = []
  const displayOrder = [...posts].sort((a, b) => Number(Boolean(b.assets)) - Number(Boolean(a.assets)))
  await db.$transaction(async (tx) => {
    for (const [index, row] of posts.entries()) {
      const id = keys[index]
      const category = await tx.category.upsert({ where: { name: row.category }, create: { name: row.category }, update: {} })
      const media = (row.assets || []).map((value) => assets[value].media)
      const type = media.length ? 'IMAGE' : 'TEXT'
      const journal = { type, category: row.category, ratio: row.ratio, caption: row.caption, detail: row.detail,
        textBody: row.textBody || '', media, poster: '', coverId: media[0]?.id || '', x: 50, y: 50 }
      const base = Date.UTC(2026, 10, 28, 8)
      const publishedAt = new Date(base - displayOrder.indexOf(row) * 3600_000)
      await tx.life.upsert({ where: { mockKey: id }, update: {}, create: {
        id, mockKey: id, title: row.caption, postType: type, content: '', journal, published: true, publishedAt,
        categories: { create: { categoryId: category.id } },
      } })
      const previousDate = new Date(base - index * 3600_000)
      if (previousDate.getTime() !== publishedAt.getTime()) {
        await tx.life.updateMany({ where: { mockKey: id, publishedAt: previousDate, journal: { equals: journal } }, data: { publishedAt } })
      }
      manifest.push({ id, category: row.category, type, ratio: row.ratio, sources: (row.assets || []).map((value) => assets[value].source), urls: media.map(({ url }) => url) })
    }
  }, { timeout: 30_000 })
  await fs.writeFile(path.join(destination, 'manifest.json'), JSON.stringify(manifest.map(({ sources, ...record }) => record), null, 2))
  console.log(`Seeded ${manifest.length} demo posts using ${assets.length} unique optimized images.`)
}

run().catch((error) => { console.error(error.message); process.exitCode = 1 }).finally(() => db.$disconnect())
