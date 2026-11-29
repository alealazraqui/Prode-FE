#!/usr/bin/env node
/**
 * Build Vite + sync dist/ a S3 + invalidacion CloudFront.
 * Requiere: AWS CLI configurado, infra/deploy.env completado, npm install hecho.
 */
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const deployEnvPath = resolve(repoRoot, 'infra/deploy.env');

function fail(message) {
  console.error(`[deploy] ${message}`);
  process.exit(1);
}

function loadDeployEnv() {
  if (!existsSync(deployEnvPath)) {
    fail(
      'Falta infra/deploy.env. Copiar infra/deploy.env.example y completar los valores del stack.',
    );
  }

  const env = {};
  for (const line of readFileSync(deployEnvPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    env[key] = value;
  }
  return env;
}

function run(label, command, args, options = {}) {
  console.log(`[deploy] ${label}`);
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...options,
  });

  if (result.error) {
    fail(`${label} fallo: ${result.error.message}`);
  }
  if (result.status !== 0) {
    fail(`${label} salio con codigo ${result.status ?? 1}`);
  }
}

const deployEnv = loadDeployEnv();
const { S3_BUCKET, CLOUDFRONT_DISTRIBUTION_ID, AWS_REGION = 'us-east-1', AWS_PROFILE } =
  deployEnv;

if (!S3_BUCKET) fail('S3_BUCKET vacio en infra/deploy.env');
if (!CLOUDFRONT_DISTRIBUTION_ID) fail('CLOUDFRONT_DISTRIBUTION_ID vacio en infra/deploy.env');

const awsEnv = { ...process.env };
if (AWS_PROFILE) {
  awsEnv.AWS_PROFILE = AWS_PROFILE;
}

const awsArgs = (args) => (AWS_PROFILE ? ['--profile', AWS_PROFILE, ...args] : args);

const buildEnv = { ...process.env };
if (deployEnv.VITE_API_BASE_URL) {
  buildEnv.VITE_API_BASE_URL = deployEnv.VITE_API_BASE_URL;
} else {
  console.warn('[deploy] VITE_API_BASE_URL no definida; el build usara .env.local o .env si existen.');
}

run('npm run build', 'npm', ['run', 'build'], { cwd: repoRoot, env: buildEnv });

run(
  'aws s3 sync',
  'aws',
  awsArgs([
    's3',
    'sync',
    resolve(repoRoot, 'dist'),
    `s3://${S3_BUCKET}`,
    '--delete',
    '--region',
    AWS_REGION,
  ]),
  { cwd: repoRoot, env: awsEnv },
);

run(
  'cloudfront invalidation',
  'aws',
  awsArgs([
    'cloudfront',
    'create-invalidation',
    '--distribution-id',
    CLOUDFRONT_DISTRIBUTION_ID,
    '--paths',
    '/*',
  ]),
  { cwd: repoRoot, env: awsEnv },
);

console.log('[deploy] Listo.');
