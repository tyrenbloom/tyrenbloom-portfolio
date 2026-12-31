const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('portfolio integrates the completed HTML structure', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  assert.match(html, /<html lang="en">/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /href="\/portfolio\/public\/css\/styles\.css"/);
  assert.match(html, /src="\/portfolio\/public\/js\/gsap-globals\.js"/);
  assert.match(html, /src="\/portfolio\/public\/js\/app\.js"/);
  assert.match(html, /src="\/portfolio\/public\/router\.js"/);
  assert.equal((html.match(/<footer\b/g) || []).length, 1);
  assert.match(html, /<a class="skip-link"/);
});

test('portfolio exposes project data and runtime bundles', () => {
  const projectData = JSON.parse(
    fs.readFileSync(path.join(root, 'server', 'data', 'portfolio-projects.json'), 'utf8')
  );

  assert.equal(projectData.projects.length, 2);
  assert.deepEqual(projectData.projects.map((project) => project.slug), ['playtrace', 'ritual']);
  assert.ok(fs.existsSync(path.join(root, 'public', 'portfolio', 'css', 'styles.css')));
  assert.ok(fs.existsSync(path.join(root, 'public', 'portfolio', 'js', 'gsap-globals.js')));
  assert.ok(fs.existsSync(path.join(root, 'public', 'portfolio', 'js', 'app.js')));
  assert.ok(fs.existsSync(path.join(root, 'public', 'portfolio', 'router.js')));
});
