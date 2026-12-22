import { expect, test } from 'claude-code/testing'

test('the desktop backdrop is the painted scene', async $ => {
  const ui = await $.ui.mount({ plugin: 'paris-painting', surface: 'desktop', component: 'Backdrop', props: { scene: 'painting', plugin: 'paris-painting', glass: false } })
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  await ui.unmount()
})

test('the whole look is accepted, message styles included', async ($, on) => {
  const seen: string[] = []
  on('theme.set', (_, e) => {
    seen.push(JSON.stringify(e))
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('ui.log', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/tmp', surface: 'desktop', isInteractive: true })
  expect(seen.length).toBe(1)
  expect(seen[0]).toContain('UserMessage')
})
