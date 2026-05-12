import { canPerform, Role } from './permissions';

describe('RBAC System Unit Tests', () => {
  test('Admin should have full access', () => {
    const role: Role = 'admin';
    expect(canPerform(role, 'MANAGE_USERS')).toBe(true);
    expect(canPerform(role, 'CREATE_PROJECT')).toBe(true);
    expect(canPerform(role, 'DELETE_PROJECT')).toBe(true);
    expect(canPerform(role, 'VIEW_LOGS')).toBe(true);
  });

  test('QA Engineer should access logs but not manage users', () => {
    const role: Role = 'qa';
    expect(canPerform(role, 'VIEW_LOGS')).toBe(true);
    expect(canPerform(role, 'MANAGE_USERS')).toBe(false);
    expect(canPerform(role, 'DELETE_PROJECT')).toBe(false);
  });

  test('Deployer should create projects but not delete them', () => {
    const role: Role = 'deployer';
    expect(canPerform(role, 'CREATE_PROJECT')).toBe(true);
    expect(canPerform(role, 'DELETE_PROJECT')).toBe(false);
  });

  test('Standard User should only access AI', () => {
    const role: Role = 'user';
    expect(canPerform(role, 'ACCESS_AI')).toBe(true);
    expect(canPerform(role, 'MANAGE_USERS')).toBe(false);
    expect(canPerform(role, 'VIEW_LOGS')).toBe(false);
  });
});
