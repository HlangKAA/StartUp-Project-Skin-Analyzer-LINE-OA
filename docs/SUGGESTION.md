# Data Storage Strategy & Privacy Guide

## Overview

This document outlines the data storage approach for the Skin Analyzer LINE OA, with a focus on privacy compliance, user preferences, and future `/profile` API implementation.

---

## Personal Data Storage Philosophy

### ✅ Current Approach
- **Store**: Only `line_user_id` (LINE's anonymous identifier, not PII)
- **Don't store**: Real names, phone numbers, emails, physical addresses
- **Benefits**: Reduced GDPR/PDPA compliance burden, privacy-first design

### 📈 Future: Profile Data Addition
With the planned `/profile` API, we will store **optional, user-provided profile data** to enable:
- Personalized skincare recommendations
- Better product matching
- Improved chatbot responses
- User preference tracking

---

## Extended User Model Structure

### User Table Fields

```
users (table)
├── id (Integer, Primary Key)
├── line_user_id (String, Unique) - LINE's anonymous ID
│
├── PROFILE FIELDS (Optional)
├── display_name (String, 100 chars)
├── age (Integer)
├── gender (String, 20 chars)
├── preferred_language (String, default: "en")
├── skin_concerns (JSON) - ["dry", "sensitive", "acne", "oily", etc.]
├── product_preferences (JSON) - ["natural", "budget-friendly", "luxury", etc.]
│
├── METADATA
├── created_at (DateTime)
└── updated_at (DateTime)
```

### Data Types Rationale

| Field | Type | Reason |
|-------|------|--------|
| `display_name` | String(100) | User's preferred name, not real name |
| `age` | Integer | Age-based skincare recommendations |
| `gender` | String(20) | Gender-specific product advice |
| `preferred_language` | String(10) | Multilingual support (en, th, ja, etc.) |
| `skin_concerns` | JSON | Multiple concerns per user (flexible) |
| `product_preferences` | JSON | Multiple preferences per user (flexible) |
| `updated_at` | DateTime | Track profile modification time |

---

## Related Models

### AnalysisResult Table (Unchanged)

```
analysis_results (table)
├── id (Integer, Primary Key)
├── user_id (Integer, Foreign Key → users.id)
├── image_path (String) - Optional: cloud storage path
├── skin_type (String) - Classification result
├── confidence_score (Float) - Model confidence
├── recommendations (JSON) - Product recommendations
└── created_at (DateTime)
```

**Note**: Analysis images should be stored in **cloud storage** (AWS S3, Azure Blob), not in the database.

---

## Planned API Endpoints

### Profile Management

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/profile/{line_user_id}` | Fetch user profile |
| `POST` | `/api/profile/{line_user_id}` | Create/update profile |
| `PATCH` | `/api/profile/{line_user_id}` | Partial update |
| `DELETE` | `/api/profile/{line_user_id}` | Delete user data (GDPR right to deletion) |

### Example Request/Response

**POST /api/profile/{line_user_id}**
```json
{
  "display_name": "Mina",
  "age": 28,
  "gender": "female",
  "preferred_language": "th",
  "skin_concerns": ["dry", "sensitive"],
  "product_preferences": ["natural", "budget-friendly"]
}
```

**Response (200 OK)**
```json
{
  "id": 1,
  "line_user_id": "U1234567890...",
  "display_name": "Mina",
  "age": 28,
  "gender": "female",
  "preferred_language": "th",
  "skin_concerns": ["dry", "sensitive"],
  "product_preferences": ["natural", "budget-friendly"],
  "created_at": "2026-02-09T10:00:00Z",
  "updated_at": "2026-02-09T10:00:00Z"
}
```

---

## Privacy & Compliance Checklist

### Data Minimization ✅
- Only collect data user explicitly provides
- No mandatory fields (all profile fields are optional)
- Default to sensible values (e.g., `preferred_language: "en"`)

### User Consent
- [ ] Add privacy policy to LINE account
- [ ] Implement consent tracking in database (optional)
- [ ] Clear data usage explanation in profile UI

### Data Rights (GDPR/PDPA)
- [ ] **Right to Access**: GET `/api/profile/{line_user_id}`
- [ ] **Right to Deletion**: DELETE endpoint to purge all user data
- [ ] **Data Portability**: Export user profile as JSON
- [ ] **Retention Policy**: Define how long data is kept (recommend 90-180 days for analysis results)

### Security
- **Encryption**: Enable TLS/SSL for all database connections
- **Authentication**: Verify `line_user_id` via LINE's SDK (already implemented)
- **Rate Limiting**: Add to `/api/profile` endpoints to prevent abuse
- **Input Validation**: Sanitize all text fields (display_name, skin_concerns, etc.)

### Data Access Control
- Users can only view/modify **their own** profile
- Validate `line_user_id` ownership before returning data
- Log all profile access attempts

---

## Implementation Notes

### JSON Fields (skin_concerns, product_preferences)

**Why JSON instead of separate tables?**
- Flexible array storage without complex joins
- Easy to add/remove concerns dynamically
- Better UX (single API call, single update)

**Example usage:**
```python
# Add concern
concerns = user.skin_concerns or []
concerns.append("acne")
user.skin_concerns = concerns
db.commit()

# Filter users by concern
users_with_dry_skin = db.query(User).filter(
    User.skin_concerns.contains("dry")
).all()
```

### Timestamp Management

```python
from sqlalchemy.sql import func
from sqlalchemy import DateTime

created_at = Column(DateTime(timezone=True), server_default=func.now())
updated_at = Column(DateTime(timezone=True), onupdate=func.now())
```

- `created_at`: Set automatically on insert
- `updated_at`: Updates automatically on each modification

---

## Migration Notes

When deploying this to production:

1. **Database Migration**: Add new columns to existing `users` table
   ```sql
   ALTER TABLE users ADD COLUMN display_name VARCHAR(100) NULL;
   ALTER TABLE users ADD COLUMN age INT NULL;
   ALTER TABLE users ADD COLUMN gender VARCHAR(20) NULL;
   ALTER TABLE users ADD COLUMN preferred_language VARCHAR(10) DEFAULT 'en';
   ALTER TABLE users ADD COLUMN skin_concerns JSON NULL;
   ALTER TABLE users ADD COLUMN product_preferences JSON NULL;
   ALTER TABLE users ADD COLUMN updated_at DATETIME NULL;
   ```

2. **Backward Compatibility**: All new fields are optional (NULL) for existing users
3. **No Data Loss**: Existing analysis history unaffected

---

## Future Enhancements

- **User Preferences Model**: Separate table for additional preferences
- **Consent Tracking**: Add `consent_given_at`, `consent_version` fields
- **Audit Logging**: Track who accessed/modified profile data
- **Anonymization**: Option to anonymize old analysis results
- **Export Data**: Add endpoint to download all user data as JSON/CSV

---

## References

- [GDPR - Right to be Forgotten](https://gdpr-info.eu/art-17-gdpr/)
- [PDPA (Thailand) Privacy Principles](https://www.pdpc.go.th/)
- [SQLAlchemy JSON Type](https://docs.sqlalchemy.org/en/14/core/types.html#json-type)
