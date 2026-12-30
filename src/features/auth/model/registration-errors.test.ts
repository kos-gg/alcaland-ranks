import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { creationRejection, requestRejection } from './registration-errors.ts';

describe('requestRejection', () => {
  it('puts an invalid email on its field', () => {
    expect(requestRejection(new ApiError(400, '', 'INVALID_EMAIL'))).toEqual({
      kind: 'email',
      text: 'Enter a valid email, like name@example.com.',
    });
  });

  it('says when no more requests are taken', () => {
    expect(requestRejection(new ApiError(503, '', 'TOO_MANY_REGISTRATIONS'))).toEqual({
      kind: 'failure',
      text: "We aren't taking new requests right now. Try again another day.",
    });
  });

  it('asks to wait after too many attempts', () => {
    expect(requestRejection(new ApiError(429, '', 'TOO_MANY_REQUESTS'))).toEqual({
      kind: 'failure',
      text: 'Too many attempts. Wait a minute and try again.',
    });
  });

  it('takes anything else as the server being out of reach', () => {
    expect(requestRejection(new TypeError('Failed to fetch'))).toEqual({
      kind: 'failure',
      text: 'Unable to connect to the server. Try again later.',
    });
  });
});

describe('creationRejection', () => {
  it('tells a link that no longer works', () => {
    const err = new ApiError(404, '', 'REGISTRATION_LINK_NOT_VALID');
    expect(creationRejection(err, 'horse123')).toEqual({ kind: 'link' });
  });

  it('tells an email that already has an account', () => {
    const err = new ApiError(409, '', 'EMAIL_ALREADY_REGISTERED');
    expect(creationRejection(err, 'horse123')).toEqual({ kind: 'email-registered' });
  });

  it('does not blame the rules for a taken username', () => {
    const err = new ApiError(409, '', 'USER_ALREADY_EXISTS');
    expect(creationRejection(err, 'horse123')).toEqual({
      kind: 'username',
      text: 'That username is taken. Choose another.',
      breaksRules: false,
    });
  });

  it('points an invalid username to its rules', () => {
    const err = new ApiError(400, '', 'INVALID_USER_NAME');
    expect(creationRejection(err, 'horse123')).toMatchObject({
      kind: 'username',
      breaksRules: true,
    });
  });

  it('points a weak password to its rules', () => {
    const err = new ApiError(400, '', 'INVALID_PASSWORD');
    expect(creationRejection(err, 'password')).toEqual({
      kind: 'password',
      text: "That password doesn't follow the rules.",
      breaksRules: true,
    });
  });

  it('says a rejected password that meets the rules is too long', () => {
    const err = new ApiError(400, '', 'INVALID_PASSWORD');
    expect(creationRejection(err, 'horse123'.repeat(10))).toEqual({
      kind: 'password',
      text: 'That password is too long. Use a shorter one.',
      breaksRules: false,
    });
  });

  it('asks for another when it is a common password, without blaming the rules', () => {
    const err = new ApiError(400, '', 'COMMON_PASSWORD');
    expect(creationRejection(err, 'password123')).toEqual({
      kind: 'password',
      text: 'That password is too common. Choose another.',
      breaksRules: false,
    });
  });

  it('asks to wait after too many attempts', () => {
    const err = new ApiError(429, '', 'TOO_MANY_REQUESTS');
    expect(creationRejection(err, 'horse123')).toEqual({
      kind: 'failure',
      text: 'Too many attempts. Wait a minute and try again.',
    });
  });
});
