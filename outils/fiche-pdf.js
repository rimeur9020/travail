// Génère fiche.pdf à partir de la fiche index.html d'une révision.
// Usage : node outils/fiche-pdf.js revisions/<categorie>/<dossier>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dossier = process.argv[2];
  if (!dossier) { console.error('Usage : node outils/fiche-pdf.js revisions/<categorie>/<dossier>'); process.exit(1); }
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.emulateMedia({ colorScheme: 'light' });
  await p.goto('file://' + path.resolve(dossier, 'index.html'), { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000); // laisser KaTeX afficher les formules
  await p.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  await p.pdf({ path: path.join(dossier, 'fiche.pdf'), format: 'A4', printBackground: true,
    margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
  await b.close();
  console.log('PDF créé :', path.join(dossier, 'fiche.pdf'));
})();
