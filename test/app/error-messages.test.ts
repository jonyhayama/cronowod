import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AppError } from '../../app/utils/app-error.ts'
import { errorMessageOf } from '../../app/utils/error-messages.ts'

test('explains the database rule that keeps an admin from removing or demoting themselves', () => {
  assert.equal(errorMessageOf(new AppError('CWM01')), 'Você não pode remover a si mesmo nem deixar de ser admin.')
})

test('explains the database rule that keeps an admin in every gym', () => {
  assert.equal(errorMessageOf(new AppError('CWM02')), 'A academia precisa ter pelo menos um admin.')
})

test('tells a user who typed a wrong password that the email or password is wrong', () => {
  assert.equal(errorMessageOf(new AppError('invalid_credentials')), 'E-mail ou senha incorretos.')
})

test('asks the user to try again when the CAPTCHA check fails', () => {
  assert.equal(errorMessageOf(new AppError('captcha_failed')), 'Não conseguimos confirmar que você não é um robô. Tente de novo.')
})

test('states the minimum password length when a new password is too short', () => {
  assert.equal(errorMessageOf(new AppError('weak_password')), 'A senha precisa ter pelo menos 8 caracteres.')
})

test('asks the user to sign in again when the function rejects their token', () => {
  assert.equal(errorMessageOf(new AppError('INVALID_JWT')), 'Sua sessão expirou. Entre de novo.')
})

test('falls back to a generic message for an unknown code', () => {
  assert.equal(errorMessageOf(new AppError('XX000')), 'Algo deu errado. Tente de novo.')
})

test('falls back to a generic message for an error that is not an app error', () => {
  assert.equal(errorMessageOf(new TypeError('Failed to fetch')), 'Algo deu errado. Tente de novo.')
})
