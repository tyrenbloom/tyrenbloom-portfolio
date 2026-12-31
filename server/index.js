const path = require('node:path');
const express = require('express');
const api = require('./routes/api');

const app = express();
const port = Number(process.env.PORT) || 3000;
const portfolioRoot = path.join(__dirname, '..');

app.use(express.json({ limit: '20kb' }));
app.use('/api', api);
app.use('/ritual', express.static(path.join(__dirname, '..', 'public')));
app.get('/ritual', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
app.use('/assets', express.static(path.join(portfolioRoot, 'assets')));
app.use('/css', express.static(path.join(portfolioRoot, 'css')));
app.use('/js', express.static(path.join(portfolioRoot, 'js')));
app.use('/pages', express.static(path.join(portfolioRoot, 'pages')));
app.use('/showcase', express.static(path.join(portfolioRoot, 'showcase')));
app.use('/public', express.static(path.join(portfolioRoot, 'public')));
app.use('/portfolio/public', express.static(path.join(portfolioRoot, 'portfolio', 'public')));
app.use('/portfolio/assets', express.static(path.join(portfolioRoot, 'portfolio', 'assets')));
app.use('/portfolio/src', express.static(path.join(portfolioRoot, 'portfolio', 'portfolio', 'src')));
app.get('/portfolio/src/data/projects.json', (req, res) => {
  res.sendFile(path.join(portfolioRoot, 'portfolio', 'portfolio', 'src', 'data', 'projects.json'));
});
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.get('/styles.css', (req, res) => res.sendFile(path.join(portfolioRoot, 'styles.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(portfolioRoot, 'script.js')));
app.get('/antigravity.js', (req, res) => res.sendFile(path.join(portfolioRoot, 'antigravity.js')));
app.get('/resume.pdf', (req, res) => res.sendFile(path.join(portfolioRoot, 'resume.pdf')));
app.get('*', (req, res) => res.sendFile(path.join(portfolioRoot, 'index.html')));

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400) return res.status(400).json({ error: 'invalid JSON body' });
  console.error(error);
  return res.status(500).json({ error: 'internal server error' });
});

if (require.main === module) app.listen(port, () => console.log(`Tracker running at http://localhost:${port}`));

module.exports = app;
