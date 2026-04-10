const express = require('express');
const fileUpload = require('express-fileupload');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.static('public'));
app.use(fileUpload());

app.post('/merge', async (req, res) => {
    if (!req.files || !req.files.pdfs) {
        return res.status(400).send('No files uploaded');
    }

    let files = Array.isArray(req.files.pdfs) ? req.files.pdfs : [req.files.pdfs];

    const mergedPdf = await PDFDocument.create();

    for (let file of files) {
        const pdf = await PDFDocument.load(file.data);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach(page => mergedPdf.addPage(page));
    }

    const mergedPdfFile = await mergedPdf.save();
    const outputPath = path.join(__dirname, 'merged.pdf');

    fs.writeFileSync(outputPath, mergedPdfFile);

    res.download(outputPath, 'merged.pdf');
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));