import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BRANCH = 'publicacao';
const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');

function run(cmd, args, options = {}) {
  return execFileSync(cmd, args, {
    stdio: 'pipe',
    encoding: 'utf8',
    cwd: ROOT,
    ...options,
  });
}

function branchExists(name) {
  try {
    run('git', ['show-ref', '--verify', '--quiet', `refs/heads/${name}`]);
    return true;
  } catch {
    return false;
  }
}

function copyRecursive(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function clearWorktree(dir) {
  for (const entry of fs.readdirSync(dir)) {
    if (entry === '.git') continue;
    fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
  }
}

function main() {
  console.log('1) Compilando o site estático (npm run build)...');
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  execFileSync(npmCmd, ['run', 'build'], { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' });

  if (!fs.existsSync(DIST_DIR) || !fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('Pasta dist/ não encontrada ou sem index.html após o build.');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecoindustria-pub-'));
  let worktreeAdded = false;

  try {
    const exists = branchExists(BRANCH);
    console.log(`2) Preparando worktree temporário para a branch "${BRANCH}" (${exists ? 'existente' : 'nova orphan'})...`);

    if (exists) {
      run('git', ['worktree', 'add', '--detach', tmpDir, BRANCH]);
      worktreeAdded = true;
      run('git', ['checkout', BRANCH], { cwd: tmpDir });
    } else {
      run('git', ['worktree', 'add', '--detach', tmpDir]);
      worktreeAdded = true;
      run('git', ['checkout', '--orphan', BRANCH], { cwd: tmpDir });
      run('git', ['rm', '-rf', '--ignore-unmatch', '.'], { cwd: tmpDir });
    }

    console.log('3) Copiando arquivos compilados de dist/ (incluindo .htaccess)...');
    clearWorktree(tmpDir);
    copyRecursive(DIST_DIR, tmpDir);

    // Stage all files including dotfiles
    run('git', ['add', '-A'], { cwd: tmpDir });

    const status = run('git', ['status', '--porcelain'], { cwd: tmpDir }).trim();
    if (!status) {
      console.log(`Nenhuma alteração detectada para a branch "${BRANCH}".`);
      return;
    }

    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
    run('git', ['commit', '-m', `Publicação compilada (${timestamp})`], { cwd: tmpDir });
    console.log(`4) Commit criado com sucesso na branch "${BRANCH}".`);
    console.log('   Para enviar à Hostinger via GitHub, execute: git push -u origin publicacao');
  } finally {
    if (worktreeAdded) {
      try {
        run('git', ['worktree', 'remove', '--force', tmpDir]);
      } catch {
        fs.rmSync(tmpDir, { recursive: true, force: true });
        try {
          run('git', ['worktree', 'prune']);
        } catch {
          // ignore
        }
      }
    } else {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
}

main();
