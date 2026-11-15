const path = require('path');
const fs = require('fs');

// POST /api/upload
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error('Aucun fichier reçu');
      err.statusCode = 400;
      throw err;
    }

    // 🔥 Retourner juste le chemin relatif
    const fileUrl = `/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// DELETE /api/upload/:filename
const deleteFile = async (req, res, next) => {
  try {
    const filePath = path.join(__dirname, '../../uploads', req.params.filename);

    if (!fs.existsSync(filePath)) {
      const err = new Error('Fichier introuvable');
      err.statusCode = 404;
      throw err;
    }

    fs.unlinkSync(filePath);
    res.status(200).json({ success: true, message: 'Fichier supprimé' });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = { uploadFile, deleteFile };