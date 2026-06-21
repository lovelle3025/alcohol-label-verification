# Alcohol Label Verification App

An AI-powered application for verifying alcohol beverage labels against TTB (Alcohol and Tobacco Tax and Trade Bureau) compliance requirements.

## Project Overview

This prototype uses computer vision and AI to automatically extract and verify required label information for alcohol beverages, including:
- Brand name
- Class/type designation
- Alcohol content
- Net contents
- Bottler/producer information
- Country of origin (for imports)
- Government health warning statement

## Tech Stack

- **Backend**: Node.js with Express.js
- **Vision AI**: OpenAI Vision API (GPT-4 Vision)
- **Image Processing**: Sharp for image optimization
- **File Upload**: Multer for handling multipart form data

## Prerequisites

- Node.js 16+ and npm
- OpenAI API key (for vision capabilities)

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/lovelle3025/alcohol-label-verification.git
   cd alcohol-label-verification
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_api_key_here
   PORT=3000
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

## Usage

### API Endpoint: POST /api/verify-label

Upload an alcohol label image for verification.

**Request:**
```bash
curl -X POST http://localhost:3000/api/verify-label \
  -F "label=@path/to/label-image.jpg"
```

**Response:**
```json
{
  "verified": true,
  "confidence": 0.95,
  "extractedFields": {
    "brandName": "OLD TOM DISTILLERY",
    "classType": "Kentucky Straight Bourbon Whiskey",
    "alcoholContent": "45% Alc./Vol. (90 Proof)",
    "netContents": "750 mL",
    "bottlerInfo": "Old Tom Distillery, Louisville, KY",
    "countryOfOrigin": "USA",
    "governmentWarning": "[Full warning text]"
  },
  "missingFields": [],
  "issues": [],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Key Features

- **Fast Processing**: Optimizes images before sending to AI
- **Comprehensive Field Detection**: Identifies all required TTB label elements
- **Compliance Validation**: Checks for mandatory government warning statements
- **Confidence Scoring**: Provides confidence levels for detected fields
- **Error Handling**: Graceful error messages for invalid uploads

## Architecture & Design Decisions

### Image Processing
- Images are optimized with Sharp before sending to OpenAI to reduce API costs and improve processing speed
- Supports common formats: JPEG, PNG, WebP

### Vision AI Approach
- Uses OpenAI's GPT-4 Vision API for robust label text extraction
- Structured prompting to ensure consistent output format
- Fallback validation for critical fields

### Validation Logic
- Government warning statement is verified for exact text requirements
- Brand names and alcohol content are cross-checked for consistency
- Missing fields are flagged with clear error messages

## Limitations & Trade-offs

1. **API Dependency**: Requires OpenAI API access (not available behind strict network firewalls)
2. **Cost**: Vision API calls have per-image costs
3. **Processing Time**: API calls take 1-3 seconds per image
4. **Angle Tolerance**: Best results with straight-on label photos; rotated/angled images may have lower accuracy
5. **Image Quality**: Poor quality or obscured labels may fail extraction

## File Structure

```
alcohol-label-verification/
├── server.js                 # Main Express server
├── routes/
│   └── verify.js            # Label verification endpoints
├── services/
│   ├── visionService.js     # OpenAI Vision API integration
│   └── validationService.js # TTB compliance validation logic
├── middleware/
│   └── uploadMiddleware.js  # Multer configuration
├── utils/
│   └── imageOptimizer.js    # Image processing utilities
├── config/
│   └── constants.js         # TTB requirements and constants
├── public/
│   └── index.html           # Web UI
├── tests/
│   └── verify.test.js       # API tests
├── .env.example             # Environment variable template
├── package.json
└── README.md
```

## Testing

Run tests with:
```bash
npm test
```

## Future Enhancements

- [ ] Database integration to store verification history
- [ ] Batch processing for multiple labels
- [ ] Label image generation for testing
- [ ] Web UI dashboard
- [ ] Export verification reports
- [ ] Support for multiple language labels
- [ ] Integration with TTB COLA system

## TTB Reference

For additional compliance information, refer to:
- TTB Guidelines: https://www.ttb.gov/
- Label Requirements: https://www.ttb.gov/alcohol/cola

## Notes

This is a prototype designed to demonstrate the feasibility of AI-powered label verification. Production deployment would require additional security hardening, database integration, audit logging, and compliance with federal data handling requirements.

## License

MIT
