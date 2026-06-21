const { REQUIRED_FIELDS, VALIDATION_RULES, GOVERNMENT_WARNING_REQUIREMENT } = require('../config/constants');

/**
 * Validate extracted label data against TTB requirements
 */
function validateLabelData(extractedData) {
  const issues = [];
  const missingFields = [];
  let verified = true;

  // Check each required field
  for (const [key, label] of Object.entries(REQUIRED_FIELDS)) {
    if (key === 'governmentWarning') {
      // Special handling for government warning
      if (!extractedData.hasGovernmentWarning) {
        issues.push({
          field: key,
          severity: 'critical',
          message: 'Government warning statement is missing or not clearly visible'
        });
        missingFields.push(key);
        verified = false;
      } else if (!validateGovernmentWarning(extractedData.governmentWarning)) {
        issues.push({
          field: key,
          severity: 'warning',
          message: 'Government warning text does not match TTB requirements exactly'
        });
      }
    } else {
      const value = extractedData[key];
      
      if (!value || value.trim() === '') {
        missingFields.push(key);
        issues.push({
          field: key,
          severity: 'critical',
          message: `${label} is missing`
        });
        verified = false;
      } else {
        // Validate field format if rules exist
        const fieldRules = VALIDATION_RULES[key];
        if (fieldRules && !validateFieldFormat(value, fieldRules)) {
          issues.push({
            field: key,
            severity: 'warning',
            message: `${label} format may be incorrect: "${value}"`
          });
        }
      }
    }
  }

  return {
    verified,
    missingFields,
    issues,
    confidence: calculateConfidence(verified, issues)
  };
}

/**
 * Validate government warning text
 */
function validateGovernmentWarning(warningText) {
  if (!warningText) return false;

  // Check for required prefix
  const hasPrefix = warningText.toUpperCase().includes(GOVERNMENT_WARNING_REQUIREMENT.prefix);
  if (!hasPrefix) {
    return false;
  }

  // Check for key phrases
  const hasKeyPhrases = 
    warningText.toUpperCase().includes('SURGEON GENERAL') &&
    warningText.toUpperCase().includes('PREGNANCY') &&
    warningText.toUpperCase().includes('BIRTH DEFECTS') &&
    warningText.toUpperCase().includes('IMPAIRS') &&
    warningText.toUpperCase().includes('DRIVE');

  return hasKeyPhrases;
}

/**
 * Validate individual field format
 */
function validateFieldFormat(value, rules) {
  if (rules.regex && !rules.regex.test(value)) {
    return false;
  }

  if (rules.minLength && value.length < rules.minLength) {
    return false;
  }

  return true;
}

/**
 * Calculate confidence score
 */
function calculateConfidence(verified, issues) {
  let confidence = 1.0;

  // Reduce confidence for each issue
  const criticalIssues = issues.filter(i => i.severity === 'critical').length;
  const warningIssues = issues.filter(i => i.severity === 'warning').length;

  confidence -= criticalIssues * 0.3; // Critical issues: -30% each
  confidence -= warningIssues * 0.1;   // Warnings: -10% each

  return Math.max(0, Math.min(1, confidence));
}

/**
 * Format validation result
 */
function formatValidationResult(extractedData, validation) {
  return {
    verified: validation.verified,
    confidence: validation.confidence,
    extractedFields: {
      brandName: extractedData.brandName || null,
      classType: extractedData.classType || null,
      alcoholContent: extractedData.alcoholContent || null,
      netContents: extractedData.netContents || null,
      bottlerInfo: extractedData.bottlerInfo || null,
      countryOfOrigin: extractedData.countryOfOrigin || null,
      governmentWarning: extractedData.governmentWarning || null
    },
    missingFields: validation.missingFields,
    issues: validation.issues,
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  validateLabelData,
  validateGovernmentWarning,
  validateFieldFormat,
  calculateConfidence,
  formatValidationResult
};
