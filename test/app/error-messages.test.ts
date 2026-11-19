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

test('tells a coach who typed an unknown pairing code to check the code on the TV', () => {
  assert.equal(errorMessageOf(new AppError('CWP01')), 'Código não encontrado. Confira o código que aparece na TV.')
})

test('tells a coach that a pairing code works only once', () => {
  assert.equal(errorMessageOf(new AppError('CWP02')), 'Esse código já foi usado. Confira o código que aparece na TV agora.')
})

test('tells a coach to use the TV\'s current code when theirs expired', () => {
  assert.equal(errorMessageOf(new AppError('CWP03')), 'Esse código expirou. Use o código que aparece na TV agora.')
})

test('tells a coach that an already paired TV must be unpaired by an admin first', () => {
  assert.equal(errorMessageOf(new AppError('CWP04')), 'Essa TV já está pareada. Um admin precisa desparear antes.')
})

test('tells a user that they are not allowed to do what the database refused', () => {
  assert.equal(errorMessageOf(new AppError('42501')), 'Você não tem permissão para isso.')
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

test('tells a coach that a timer value is outside what the database allows', () => {
  assert.equal(errorMessageOf(new AppError('23514')), 'Confira o timer: algum valor está fora do permitido.')
})

test('tells a coach that another coach changed the screen before their change landed', () => {
  assert.equal(errorMessageOf(new AppError('screen_changed')), 'Outro coach alterou esta tela. Confira e tente de novo.')
})

test('tells a coach to check the timer when the app refuses the screen state it built', () => {
  assert.equal(errorMessageOf(new AppError('invalid_screen_state')), 'Confira o timer: algum valor está fora do permitido.')
})
