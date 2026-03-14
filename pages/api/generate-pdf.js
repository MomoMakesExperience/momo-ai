export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { fiche } = req.body;
  if (!fiche) return res.status(400).json({ error: 'Données fiche manquantes' });

  try {
    // Utiliser pdfmake côté serveur
    const pdfMake = require('pdfmake/build/pdfmake');
    const pdfFonts = require('pdfmake/build/vfs_fonts');
    pdfMake.vfs = pdfFonts.pdfMake.vfs;

    // Palette de couleurs SECK Mamadou
    const C = {
      titleBlue: '#1A3A6B',
      sectionRed: '#7B1A1A',
      subCyan: '#0070C0',
      headerGray: '#D9D9D9',
      codeGray: '#F2F2F2',
      astuceBg: '#FFF9E6',
      astuceBorder: '#F4B942',
      attentionBg: '#FDE9E9',
      attentionBdr: '#C0392B',
      defBg: '#EAF4FB',
      defBorder: '#0070C0',
      exBg: '#F0FBF0',
      exBorder: '#27AE60',
      white: '#FFFFFF',
      darkText: '#1A1A1A',
    };

    const PASTILLES = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];

    // Fonction : block coloré
    const colorBox = (label, content, bg, borderColor) => ({
      table: {
        widths: ['*'],
        body: [[{
          stack: [
            { text: label, bold: true, color: borderColor, fontSize: 10, margin: [0, 0, 0, 4] },
            { text: content, color: C.darkText, fontSize: 10 },
          ],
          fillColor: bg,
          margin: [8, 8, 8, 8],
        }]],
      },
      layout: {
        hLineWidth: () => 0.5,
        vLineWidth: (i) => i === 0 ? 3 : 0.5,
        hLineColor: () => borderColor,
        vLineColor: (i) => i === 0 ? borderColor : borderColor,
      },
      margin: [0, 6, 0, 6],
    });

    // Générer le contenu
    const content = [];

    // ── Couverture ──────────────────────────────────────────────────────────
    content.push(
      { text: fiche.title || 'FICHE DE RÉVISION', style: 'mainTitle', alignment: 'center', margin: [0, 40, 0, 10] },
      {
        text: fiche.subtitle || '',
        style: 'subtitle',
        alignment: 'center',
        margin: [0, 0, 0, 20],
      },
      {
        canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 3, lineColor: C.sectionRed }],
        margin: [0, 0, 0, 30],
      }
    );

    // ── Sections ────────────────────────────────────────────────────────────
    for (const section of (fiche.sections || [])) {
      // Header section rouge
      content.push({
        table: {
          widths: ['*'],
          body: [[{
            text: section.title,
            bold: true,
            fontSize: 14,
            color: C.white,
            fillColor: C.sectionRed,
            margin: [10, 8, 10, 8],
          }]],
        },
        layout: 'noBorders',
        margin: [0, 16, 0, 8],
      });

      for (const sub of (section.subsections || [])) {
        // Titre sous-section cyan
        content.push({
          text: sub.title,
          bold: true,
          fontSize: 12,
          color: C.subCyan,
          decoration: 'underline',
          decorationColor: C.subCyan,
          margin: [0, 10, 0, 6],
        });

        for (const block of (sub.blocks || [])) {
          if (block.type === 'text') {
            content.push({ text: block.content, fontSize: 10, color: C.darkText, margin: [0, 3, 0, 3], lineHeight: 1.4 });
          }
          else if (block.type === 'definition') {
            content.push(colorBox('Définition', block.content, C.defBg, C.defBorder));
          }
          else if (block.type === 'astuce') {
            content.push(colorBox('Astuce :', block.content, C.astuceBg, C.astuceBorder));
          }
          else if (block.type === 'attention') {
            content.push(colorBox('⚠ Attention :', block.content, C.attentionBg, C.attentionBdr));
          }
          else if (block.type === 'exemple') {
            content.push(colorBox('Exemple :', block.content, C.exBg, C.exBorder));
          }
          else if (block.type === 'list') {
            const items = (block.items || []).map((item, i) => ({
              columns: [
                { text: PASTILLES[i] || '•', bold: true, color: C.subCyan, width: 20, fontSize: 10 },
                { text: item, fontSize: 10, color: C.darkText, lineHeight: 1.3 },
              ],
              margin: [10, 2, 0, 2],
            }));
            content.push(...items);
          }
          else if (block.type === 'table' && block.headers) {
            const headerRow = block.headers.map(h => ({
              text: h, bold: true, fillColor: C.headerGray, fontSize: 9, margin: [4, 4, 4, 4],
            }));
            const dataRows = (block.rows || []).map((row, ri) =>
              row.map(cell => ({
                text: cell, fontSize: 9, fillColor: ri % 2 === 0 ? C.white : C.codeGray, margin: [4, 3, 4, 3],
              }))
            );
            content.push({
              table: {
                headerRows: 1,
                widths: block.headers.map(() => `${Math.floor(100 / block.headers.length)}%`),
                body: [headerRow, ...dataRows],
              },
              layout: {
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#AAAAAA',
                vLineColor: () => '#AAAAAA',
              },
              margin: [0, 6, 0, 6],
            });
          }
        }
      }
    }

    // Définition des styles
    const docDefinition = {
      pageSize: 'A4',
      pageMargins: [50, 50, 50, 50],
      content,
      styles: {
        mainTitle: {
          font: 'Roboto',
          fontSize: 24,
          bold: true,
          color: C.titleBlue,
        },
        subtitle: {
          fontSize: 14,
          italics: true,
          color: C.titleBlue,
        },
      },
      defaultStyle: {
        font: 'Roboto',
        fontSize: 10,
        color: C.darkText,
      },
    };

    // Générer le PDF
    const pdfDoc = pdfMake.createPdf(docDefinition);

    const pdfBuffer = await new Promise((resolve, reject) => {
      pdfDoc.getBuffer((buffer) => {
        resolve(buffer);
      });
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="fiche-revision.pdf"`);
    return res.send(Buffer.from(pdfBuffer));

  } catch (err) {
    console.error('[generate-pdf]', err);
    return res.status(500).json({ error: 'Erreur lors de la création du PDF : ' + err.message });
  }
}
