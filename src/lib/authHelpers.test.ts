import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmailAddress,
  registerAccountInList,
  validateAuthFields,
  verifyAccountInList,
} from './authHelpers';

test('isValidEmailAddress enforces valid domain and format', () => {
  assert.equal(isValidEmailAddress('priya@webvi.be'), true);
  assert.equal(isValidEmailAddress('  user.name+tag@company.co.uk  '), true);
  assert.equal(isValidEmailAddress('notanemail'), false);
  assert.equal(isValidEmailAddress('user@localhost'), false);
  assert.equal(isValidEmailAddress('user@domain.'), false);
  assert.equal(isValidEmailAddress('@domain.com'), false);
});

test('validateAuthFields checks email, password length, and workspace name', () => {
  const badEmail = validateAuthFields({
    mode: 'signin',
    email: 'bad@',
    password: 'secret123',
  });
  assert.equal(badEmail.valid, false);

  const shortPass = validateAuthFields({
    mode: 'signin',
    email: 'priya@webvi.be',
    password: '12345',
  });
  assert.equal(shortPass.valid, false);

  const missingWs = validateAuthFields({
    mode: 'signup',
    email: 'priya@webvi.be',
    password: 'password123',
    workspaceName: ' ',
  });
  assert.equal(missingWs.valid, false);

  const validSignin = validateAuthFields({
    mode: 'signin',
    email: ' Priya@WebVi.be ',
    password: 'password123',
  });
  assert.equal(validSignin.valid, true);
  assert.equal(validSignin.normalizedEmail, 'priya@webvi.be');
});

test('registerAccountInList and verifyAccountInList validate credentials strictly', () => {
  const reg1 = registerAccountInList([], {
    email: 'Alex@Company.com',
    password: 'strongPassword1',
    workspaceName: 'Alpha Launch',
  });
  assert.equal(reg1.ok, true);
  assert.equal(reg1.nextAccounts.length, 1);

  const duplicate = registerAccountInList(reg1.nextAccounts, {
    email: 'alex@company.com',
    password: 'anotherPassword',
    workspaceName: 'Beta',
  });
  assert.equal(duplicate.ok, false);

  const missingUser = verifyAccountInList(
    reg1.nextAccounts,
    'unknown@company.com',
    'strongPassword1'
  );
  assert.equal(missingUser.ok, false);

  const wrongPassword = verifyAccountInList(
    reg1.nextAccounts,
    'alex@company.com',
    'wrongPass99'
  );
  assert.equal(wrongPassword.ok, false);

  const validLogin = verifyAccountInList(
    reg1.nextAccounts,
    'ALEX@company.com',
    'strongPassword1'
  );
  assert.equal(validLogin.ok, true);
  assert.equal(validLogin.account?.workspaceName, 'Alpha Launch');
});
