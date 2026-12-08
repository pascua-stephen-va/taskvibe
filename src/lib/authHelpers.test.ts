import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmailAddress,
  registerAccountInList,
  removeAccountFromList,
  validateAuthFields,
  verifyAccountInList,
} from './authHelpers';

test('isValidEmailAddress enforces valid domain and format', () => {
  assert.equal(isValidEmailAddress('name@company.com'), true);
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
    email: 'name@company.com',
    password: '12345',
  });
  assert.equal(shortPass.valid, false);

  const missingWs = validateAuthFields({
    mode: 'signup',
    email: 'name@company.com',
    password: 'password123',
    workspaceName: ' ',
  });
  assert.equal(missingWs.valid, false);

  const validSignin = validateAuthFields({
    mode: 'signin',
    email: ' Name@Company.com ',
    password: 'password123',
  });
  assert.equal(validSignin.valid, true);
  assert.equal(validSignin.normalizedEmail, 'name@company.com');
});

test('registerAccountInList, verifyAccountInList, and removeAccountFromList manage accounts strictly', () => {
  const reg1 = registerAccountInList([], {
    email: 'Alex@Company.com',
    password: 'strongPassword1',
    workspaceName: 'Alpha Workspace',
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
  assert.equal(validLogin.account?.workspaceName, 'Alpha Workspace');

  const reg2 = registerAccountInList(reg1.nextAccounts, {
    email: 'sam@company.com',
    password: 'secondPassword2',
    workspaceName: 'Sam Studio',
  });
  assert.equal(reg2.nextAccounts.length, 2);

  const afterDelete = removeAccountFromList(reg2.nextAccounts, 'ALEX@company.com');
  assert.equal(afterDelete.length, 1);
  assert.equal(afterDelete[0].email, 'sam@company.com');
});
