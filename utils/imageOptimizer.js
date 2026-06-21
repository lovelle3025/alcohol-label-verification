const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

/**
 * Optimize image for vision API processing
 * - Resize to reasonable dimensions
 * - Convert to JPEG for efficiency
 * - Compress to reduce API costs
 */
async function optimizeImage(inputPath) {
  try {
    const filename = path.basename(inputPath, path.extname(inputPath));
    const optimizedPath = path.join(
      path.dirname(inputPath),
      `${filename}-optimized.jpg`
    );

    await sharp(inputPath)
      .resize(1920, 1440, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: 85, progressive: true })
      .toFile(optimizedPath);

    return optimizedPath;
  } catch (error) {
    console.error('Image optimization error:', error);
    throw new Error(`Failed to optimize image: ${error.message}`);
  }
}

/**
 * Convert image to base64 for API transmission
 */
async function imageToBase64(imagePath) {
  try {
    const imageBuffer = await fs.readFile(imagePath);
    return imageBuffer.toString('base64');
  } catch (error) {
    throw new Error(`Failed to read image: ${error.message}`);
  }
}

/**
 * Get image MIME type
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp'
  };
  return mimeTypes[ext] || 'image/jpeg';
}

/**
 * Validate image file
 */
function validateImageFile(file) {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!file) {
    throw new Error('No file provided');
  }

  if (!allowedMimes.includes(file.mimetype)) {
    throw new Error('Invalid file type. Must be JPEG, PNG, or WebP');
  }

  if (file.size > maxSize) {
    throw new Error('File too large. Maximum size is 5MB');
  }

  return true;
}

/**
 * Clean up temporary files
 */
async function cleanupTempFiles(filePaths) {
  try {
    for (const filePath of filePaths) {
      await fs.unlink(filePath);
    }
  } catch (error) {
    console.warn('Error cleaning up temporary files:', error);
  }
}

module.exports = {
  optimizeImage,
  imageToBase64,
  getMimeType,
  validateImageFile,
  cleanupTempFiles
};
