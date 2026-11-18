import assert from 'node:assert/strict'
import { test } from 'node:test'
import { temporaryPasswordMessageOf, whatsAppShareUrlOf } from '../../app/utils/temporary-password-message.ts'

const issued = { email: 'coach@cronowod.test', temporaryPassword: 'abcd-efgh-jkmn-pqrs' }

test('writes the app link, the email and the temporary password, and asks for a change on first sign-in', () => {
  assert.equal(
    temporaryPasswordMessageOf('https://cronowod.jony.dev', issued),
    'Seu acesso ao CronoWOD\nhttps://cronowod.jony.dev\nE-mail: coach@cronowod.test\nSenha temporária: abcd-efgh-jkmn-pqrs\nTroque no primeiro acesso.'
  )
})

test('shares a message through a WhatsApp link that lets the admin pick the contact', () => {
  assert.equal(whatsAppShareUrlOf('Senha: a&b c'), 'https://wa.me/?text=Senha%3A%20a%26b%20c')
})
