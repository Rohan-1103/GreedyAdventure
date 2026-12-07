import assert from 'node:assert/strict';
import { providerErrorMessage } from '../src/lib/ai/provider-error';
assert.match(providerErrorMessage({message:'To use free AI Gateway credit, add a credit card'}),/verification/);
assert.match(providerErrorMessage({cause:{message:'customer_verification_required'}}),/verification/);
assert.match(providerErrorMessage({statusCode:401}),/API key/);
assert.match(providerErrorMessage({statusCode:429}),/token-per-minute/);
assert.ok(!providerErrorMessage({message:'secret-key-test'}).includes('secret-key-test'));
console.log('PASS: billing, authentication, quota and safe fallback errors.');
