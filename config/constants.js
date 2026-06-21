// TTB Required Label Fields
const REQUIRED_FIELDS = {
  brandName: 'Brand Name',
  classType: 'Class/Type Designation',
  alcoholContent: 'Alcohol Content',
  netContents: 'Net Contents',
  bottlerInfo: 'Bottler/Producer Name and Address',
  governmentWarning: 'Government Health Warning Statement'
};

// Government Warning Requirements
const GOVERNMENT_WARNING_REQUIREMENT = {
  required: true,
  mustBeInAllCaps: true,
  prefix: 'GOVERNMENT WARNING:',
  keyPhrase: 'GOVERNMENT WARNING'
};

// Standard Government Warning Text (varies by beverage type)
const STANDARD_WARNINGS = {
  spirits: 'GOVERNMENT WARNING: (1) According to the Surgeon General, women should not drink alcoholic beverages during pregnancy because of the risk of birth defects. (2) Consumption of alcoholic beverages impairs your ability to drive a car or operate machinery, and may cause health problems.',
  wine: 'GOVERNMENT WARNING: (1) According to the Surgeon General, women should not drink alcoholic beverages during pregnancy because of the risk of birth defects. (2) Consumption of alcoholic beverages impairs your ability to drive a car or operate machinery, and may cause health problems.',
  beer: 'GOVERNMENT WARNING: (1) According to the Surgeon General, women should not drink alcoholic beverages during pregnancy because of the risk of birth defects. (2) Consumption of alcoholic beverages impairs your ability to drive a car or operate machinery, and may cause health problems.'
};

// Validation Rules
const VALIDATION_RULES = {
  alcoholContent: {
    regex: /(\d+\.?\d*)\s*(%|Alc\.\/Vol\.|proof|PROOF)/i,
    required: true
  },
  netContents: {
    regex: /(\d+\.?\d*)\s*(mL|ml|L|l|fl\s?oz|FL\s?OZ)/i,
    required: true
  },
  brandName: {
    minLength: 2,
    required: true
  }
};

module.exports = {
  REQUIRED_FIELDS,
  GOVERNMENT_WARNING_REQUIREMENT,
  STANDARD_WARNINGS,
  VALIDATION_RULES
};
