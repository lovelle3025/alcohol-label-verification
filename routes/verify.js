const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const visionService = require('../services/visionService');
const validationService = require('../services/validationService');
const imageOptimizer = require('../utils/imageOptimizer');

/**
 * POST /api/verify-label
 * Upload and verify an alcohol label image
 */
router.post('/verify-label', upload.single('label'), async (req, res) => {
  const tempFiles = [];

  try {
    // Validate file was uploaded
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please provide a label image file'
      });
    }

    tempFiles.push(req.file.path);

    // Validate image file
    imageOptimizer.validateImageFile(req.file);

    // Optimize image for vision API
    console.log('Optimizing image...');
    const optimizedImagePath = await imageOptimizer.optimizeImage(req.file.path);
    tempFiles.push(optimizedImagePath);

    // Extract label information using Vision API
    console.log('Extracting label information...');
    const extractedData = await visionService.extractLabelInfoV2(optimizedImagePath);

    // Validate extracted data
    console.log('Validating label data...');
    const validation = validationService.validateLabelData(extractedData);

    // Format response
    const result = validationService.formatValidationResult(extractedData, validation);

    res.json(result);

  } catch (error) {
    console.error('Verification error:', error);
    
    let statusCode = 500;
    let errorMessage = 'Failed to verify label';

    if (error.message.includes('Invalid file type')) {
      statusCode = 400;
      errorMessage = error.message;
    } else if (error.message.includes('File too large')) {
      statusCode = 400;
      errorMessage = error.message;
    } else if (error.message.includes('No file')) {
      statusCode = 400;
      errorMessage = error.message;
    }

    res.status(statusCode).json({
      error: errorMessage,
      message: error.message,
      timestamp: new Date().toISOString()
    });

  } finally {
    // Clean up temporary files
    await imageOptimizer.cleanupTempFiles(tempFiles);
  }
});

/**
 * GET /api/verify-label
 * Returns API documentation
 */
router.get('/verify-label', (req, res) => {
  res.json({
    endpoint: 'POST /api/verify-label',
    description: 'Upload an alcohol label image for TTB compliance verification',
    method: 'POST',
    contentType: 'multipart/form-data',
    parameters: {
      label: {
        type: 'file',
        description: 'Alcohol label image (JPEG, PNG, or WebP)',
        maxSize: '5MB',
        required: true
      }
    },
    example: {
      request: 'curl -X POST http://localhost:3000/api/verify-label -F "label=@label.jpg"',
      response: {
        verified: true,
        confidence: 0.95,
        extractedFields: {
          brandName: 'OLD TOM DISTILLERY',
          classType: 'Kentucky Straight Bourbon Whiskey',
          alcoholContent: '45% Alc./Vol. (90 Proof)',
          netContents: '750 mL',
          bottlerInfo: 'Old Tom Distillery, Louisville, KY',
          countryOfOrigin: 'USA',
          governmentWarning: '[Standard warning text]'
        },
        missingFields: [],
        issues: [],
        timestamp: '2024-01-15T10:30:00Z'
      }
    }
  });
});

module.exports = router;
