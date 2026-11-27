import assert from 'node:assert/strict'
import { test } from 'node:test'
import { internalPathOf, loginRouteFor, newWorkoutPathOn, screenPathOf, signedInRouteOf, workoutsBackPathOf, workoutsWeekPathFor } from '../../app/utils/routes.ts'

const SCANNED_PAIR_PATH = '/screens/pair?code=K7QM4XPA'

test('keeps an internal path with its query and hash', () => {
  assert.equal(internalPathOf('/screens/pair?code=K7QM4XPA#top'), '/screens/pair?code=K7QM4XPA#top')
})

test('refuses a redirect to another site', () => {
  assert.deepEqual(
    ['https://evil.example/screens', '//evil.example/screens', '/\\evil.example/screens', '\\\\evil.example', 'javascript:alert(1)'].map(internalPathOf),
    [null, null, null, null, null]
  )
})

test('refuses a redirect that is not a string', () => {
  assert.deepEqual([undefined, null, ['/screens']].map(internalPathOf), [null, null, null])
})

test('sends a signed-out visitor to the login page with the page they asked for', () => {
  assert.deepEqual(loginRouteFor(SCANNED_PAIR_PATH), { path: '/', query: { redirect: SCANNED_PAIR_PATH } })
})

test('sends a coach who just signed in to the page they asked for', () => {
  assert.equal(signedInRouteOf(false, SCANNED_PAIR_PATH), SCANNED_PAIR_PATH)
})

test('sends a coach who just signed in to the screens when they asked for no page', () => {
  assert.equal(signedInRouteOf(false, undefined), '/screens')
})

test('sends a coach who just signed in to the screens when the requested page is on another site', () => {
  assert.equal(signedInRouteOf(false, '//evil.example/screens'), '/screens')
})

test('sends a coach who must change their password to the password page first, keeping the page they asked for', () => {
  assert.deepEqual(signedInRouteOf(true, SCANNED_PAIR_PATH), { path: '/password', query: { redirect: SCANNED_PAIR_PATH } })
})

test('sends a coach who must change their password and asked for no page to the password page', () => {
  assert.equal(signedInRouteOf(true, undefined), '/password')
})

test('puts a screen\'s remote control under the screens list', () => {
  assert.equal(screenPathOf('00000000-0000-4000-8000-000000000301'), '/screens/00000000-0000-4000-8000-000000000301')
})

test('opens the Treinos week that holds a day, by that week\'s Monday', () => {
  assert.equal(workoutsWeekPathFor('2026-11-27'), '/workouts?week=2026-11-23')
})

test('opens the Treinos page on this week for no day', () => {
  assert.equal(workoutsWeekPathFor(null), '/workouts')
})

test('opens a new workout planned for a day', () => {
  assert.equal(newWorkoutPathOn('2026-11-24'), '/workouts/new?date=2026-11-24')
})

test('goes back from the workout editor to the Treinos week the coach came from', () => {
  assert.equal(workoutsBackPathOf('/workouts?week=2026-11-30', '/workouts?week=2026-11-23'), '/workouts?week=2026-11-30')
})

test('goes back from the workout editor to the fallback week when the coach came from anywhere but Treinos', () => {
  assert.deepEqual(
    [undefined, null, '/screens', '/workouts/new', '/workouts/00000000-0000-4000-8000-000000000401', '//evil.example/workouts'].map(previous => workoutsBackPathOf(previous, '/workouts?week=2026-11-23')),
    Array(6).fill('/workouts?week=2026-11-23')
  )
})
