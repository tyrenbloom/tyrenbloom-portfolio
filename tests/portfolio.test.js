const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('portfolio integrates the completed HTML structure', () => {
  const html = fs.readFileSync(path.join(root, 'src', 'pages', 'index.astro'), 'utf8');

  assert.match(html, /<BaseLayout>/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /<ProjectGrid projects=/);
  assert.match(html, /<ResumeSection \/>/);
  assert.match(html, /<ContactSection \/>/);
  const layout = fs.readFileSync(path.join(root, 'src', 'layouts', 'BaseLayout.astro'), 'utf8');
  assert.match(layout, /<SiteHeader \/>/);
  assert.match(layout, /<SiteFooter \/>/);
  assert.doesNotMatch(html, /Playtrace Gaming Statistics|playtrace-overview|playtrace-library|Résumé|résumé/);
});

test('portfolio exposes project data and static project routes', () => {
  const projectData = JSON.parse(
    fs.readFileSync(path.join(root, 'src', 'data', 'projects.json'), 'utf8')
  );

  assert.equal(projectData.projects.length, 2);
  assert.deepEqual(projectData.projects.map((project) => project.slug), ['playtrace', 'ritual']);
  assert.equal(projectData.projects[0].liveUrl, '/showcase/playtrace.html');
  assert.ok(fs.existsSync(path.join(root, 'src', 'pages', 'projects', '[slug].astro')));
  assert.ok(fs.existsSync(path.join(root, 'src', 'components', 'ProjectCard.astro')));
  assert.ok(fs.existsSync(path.join(root, 'site-public', 'showcase', 'playtrace.html')));
  assert.ok(fs.existsSync(path.join(root, 'site-public', 'css', 'styles.css')));
});

test('certification entries reference published certificate PDFs', () => {
  const projectData = JSON.parse(
    fs.readFileSync(path.join(root, 'src', 'data', 'projects.json'), 'utf8')
  );

  assert.equal(projectData.certifications.length, 4);
  for (const certification of projectData.certifications) {
    assert.match(certification.document, /^\/certificates\/.+\.pdf$/);
    assert.ok(
      fs.existsSync(
        path.join(root, 'site-public', certification.document.replace(/^\/+/, ''))
      ),
      `Missing published certificate: ${certification.document}`
    );
  }
});
