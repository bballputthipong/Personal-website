import assert from 'node:assert/strict'
import test from 'node:test'
import { emptyJournal } from '../../src/lib/life-journal'
import { validateJournal } from '../../src/lib/life-validation'

const image = (index: number) => ({ id: String(index), url: `/life-demo/${index}.webp`, alt: '' })

test('image posts accept one or ten distinct images and keep the selected cover', () => {
  assert.equal(validateJournal({ ...emptyJournal, media: [image(1)] }, true).coverId, '1')
  const media = Array.from({ length: 10 }, (_, index) => image(index))
  assert.deepEqual(validateJournal({ ...emptyJournal, media, coverId: '7', x: 119 }, true), { ...emptyJournal, media, coverId: '7', x: 100 })
  assert.throws(() => validateJournal({ ...emptyJournal, media: [...media, image(11)] }, true), /up to 10/)
  assert.throws(() => validateJournal({ ...emptyJournal, media: [image(1), image(1)] }, true), /duplicate/)
})

test('drafts can be incomplete and published posts require type-specific content', () => {
  assert.equal(validateJournal(emptyJournal, false).media.length, 0)
  assert.throws(() => validateJournal(emptyJournal, true), /at least one image/)
  assert.throws(() => validateJournal({ ...emptyJournal, type: 'TEXT' }, true), /Add text/)
  assert.equal(validateJournal({ ...emptyJournal, type: 'TEXT', textBody: '  A short note.  ' }, true).textBody, 'A short note.')
  const video = { ...emptyJournal, type: 'VIDEO', media: [{ id: 'video', url: '/test.mp4', alt: '' }] }
  assert.throws(() => validateJournal(video, true), /video and a poster/)
  assert.equal(validateJournal({ ...video, poster: '/poster.webp' }, true).media.length, 1)
  assert.throws(() => validateJournal({ ...video, poster: 'javascript:alert(1)' }, true), /Invalid media URL/)
})
