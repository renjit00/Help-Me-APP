# Social Support Wizard

A comprehensive 3-step mobile application wizard built with React Native (Expo) for collecting social support requests with AI-assisted message writing.

## Features

- ✅ **Multi-step Form Flow**: 3-step wizard with validation and progress indicator
- ✅ **Local Auto-Save**: Automatic saving to device storage using AsyncStorage
- ✅ **AI Assistance**: "Help Me Write" feature using OpenAI GPT API for Step 3
- ✅ **Localization**: Full English and Arabic support with RTL layout
- ✅ **Form Validation**: Real-time field validation with clear error messages
- ✅ **Smooth Navigation**: Polished UI with smooth transitions and error handling
- ✅ **Responsive Design**: Works across different screen sizes

## Architecture

### Directory Structure

```
components/wizard/
├── Button.tsx           # Reusable button component
├── FormInput.tsx        # Text input component with validation
├── Picker.tsx           # Dropdown/select component
├── ProgressIndicator.tsx # Step progress indicator
├── StepOne.tsx          # Personal information form
├── StepTwo.tsx          # Support details form
├── StepThree.tsx        # Message form with AI assistance
└── Wizard.tsx           # Main wizard container

localization/
├── en.json              # English translations
└── ar.json              # Arabic translations with RTL

hooks/
├── use-i18n.ts          # Localization hook with RTL support
├── use-color-scheme.ts  # Theme hook
├── use-theme-color.ts   # Color hook
└── use-local-storage.ts # AsyncStorage hook for auto-save

services/
└── openai.ts            # OpenAI API integration

utils/
└── validation.ts        # Form validation utilities

app/
└── wizard.tsx           # Wizard screen component
```

## Step Breakdown

### Step 1: Personal Information
- First Name (required)
- Last Name (required)
- Email Address (required, validated)
- Phone Number (optional, validated)

### Step 2: Support Details
- Support Category (required): Mental Health, Crisis, Counseling, Grief, Relationships, Other
- Brief Description (required, min 10 characters)
- Urgency Level (required): Not Urgent, Moderate, Urgent

### Step 3: Your Message
- Detailed Message (required, min 20 characters, max 2000)
- AI "Help Me Write" button to improve message using OpenAI GPT

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure OpenAI API Key

#### Option A: Using Environment Variables (Recommended)

1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

2. Add your OpenAI API key:
```
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-actual-api-key-here
```

Get your API key from: https://platform.openai.com/api-keys

#### Option B: Using Expo Configuration

Update `app.json` to include your API key in the `extra` field:
```json
{
  "expo": {
    "extra": {
      "openaiApiKey": "sk-your-api-key"
    }
  }
}
```

Then access it in your code:
```typescript
import Constants from 'expo-constants';
const apiKey = Constants.expoConfig?.extra?.openaiApiKey;
```

### 3. Run the Application

```bash
# Start the development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web
npm run web
```

## Usage

### Accessing the Wizard

The wizard is available at the `/wizard` route. You can navigate to it using:

```typescript
import { router } from 'expo-router';

router.push('/wizard');
```

### Using the Wizard Component

```tsx
import { Wizard } from '@/components/wizard/Wizard';

export default function MyScreen() {
  const handleSubmit = async (data) => {
    console.log('Submitted data:', data);
    // Send to your backend
    const response = await fetch('/api/support-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  };

  return <Wizard onSubmit={handleSubmit} showLanguageToggle={true} />;
}
```

## Localization

### Switching Languages

Users can toggle between English and Arabic using the language button in the wizard header.

The app automatically handles:
- RTL layout for Arabic
- Text direction
- UI mirroring

### Adding New Translations

1. Update `localization/en.json` with English text
2. Update `localization/ar.json` with Arabic text
3. Access translations in components using the `useI18n` hook:

```typescript
import { useI18n } from '@/hooks/use-i18n';

const { t, language, setLanguage } = useI18n();

// Use translations
const placeholder = t('step1.firstName_placeholder');

// Switch language
setLanguage('ar'); // Switch to Arabic
```

## Auto-Save Feature

Form data is automatically saved to device storage after each change:

```typescript
const {
  value: formData,
  setValue: setFormData,
  clearValue: resetFormData,
} = useLocalStorage('wizard_form_data', initialData, {
  debounceMs: 1000, // Wait 1 second before saving
});
```

When users return to the wizard, previously saved data is automatically restored.

## AI Assistance

### How It Works

1. User enters an initial message in Step 3
2. Clicks "Help Me Write" button
3. Message is sent to OpenAI GPT API with category context
4. AI generates an improved version
5. Improved message replaces the original text

### Configuration

The AI assistance uses the following parameters:
- **Model**: `gpt-3.5-turbo` (can be changed)
- **Temperature**: 0.7 (balanced creativity)
- **Max Tokens**: 500 (response length)

Edit `services/openai.ts` to customize:

```typescript
const improvedMessage = await openaiService.generateMessage(
  category,
  userMessage,
  {
    model: 'gpt-4',              // Change model
    temperature: 0.8,             // Change creativity
    maxTokens: 1000,              // Change length
  }
);
```

## Form Validation

### Validation Rules

**Step 1:**
- First Name: Required, non-empty
- Last Name: Required, non-empty
- Email: Required, valid email format
- Phone: Optional, valid phone format if provided

**Step 2:**
- Category: Required selection
- Description: Required, minimum 10 characters
- Urgency: Required selection

**Step 3:**
- Message: Required, minimum 20 characters, maximum 2000 characters

### Custom Validation

Create custom validators in `utils/validation.ts`:

```typescript
export const validateCustomField = (data): ValidationResult => {
  const errors: ValidationError[] = [];
  
  if (!data.field || !validators.required(data.field)) {
    errors.push({
      field: 'fieldName',
      message: 'Field is required',
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};
```

## API Integration

### Submitting Form Data

```typescript
const handleWizardSubmit = async (data: WizardFormData) => {
  const response = await fetch('https://your-api.com/support-requests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      personalInfo: data.step1,
      supportDetails: data.step2,
      message: data.step3,
      timestamp: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to submit');
  }

  return response.json();
};
```

## Error Handling

The wizard includes comprehensive error handling:

- **Validation Errors**: Real-time field validation with clear messages
- **Network Errors**: Graceful handling of API failures
- **AI Errors**: Fallback messages if OpenAI API fails
- **Storage Errors**: Handles AsyncStorage errors without crashing

## Performance Optimization

- **Debounced Auto-Save**: Saves only after user stops typing (1 second)
- **Lazy Loading**: Step components only render when active
- **Optimized Renders**: UseCallback and memoization prevent unnecessary re-renders
- **Async Operations**: API calls don't block UI

## Security Considerations

1. **API Key Protection**:
   - Use environment variables, never hardcode keys
   - Use `EXPO_PUBLIC_` prefix for safe public exposure
   - Store sensitive keys on backend when possible

2. **Data Privacy**:
   - Form data stored locally on device
   - Send to backend over HTTPS only
   - Implement proper authentication

3. **Input Validation**:
   - Validate on client side for UX
   - Always validate on server side
   - Sanitize inputs before storage

## Customization

### Styling

Theme colors are defined in `constants/theme.ts`:

```typescript
export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: '#0a7ea4',
    // ...
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#fff',
    // ...
  },
};
```

### Custom Theme

Create a custom theme hook:

```typescript
export function useCustomTheme() {
  const colorScheme = useColorScheme();
  
  return {
    colors: {
      primary: '#your-color',
      secondary: '#your-color',
      // ...
    },
  };
}
```

## Testing

### Testing Form Validation

```typescript
import { validateStep1 } from '@/utils/validation';

describe('Step 1 Validation', () => {
  it('should validate required fields', () => {
    const result = validateStep1({
      firstName: '',
      lastName: 'Doe',
      email: 'test@example.com',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors[0].field).toBe('firstName');
  });
});
```

### Testing Components

Use React Native Testing Library to test wizard components:

```typescript
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Wizard } from '@/components/wizard/Wizard';

describe('Wizard', () => {
  it('should submit form with valid data', async () => {
    const onSubmit = jest.fn();
    render(<Wizard onSubmit={onSubmit} />);

    // Fill form and submit
    fireEvent.press(screen.getByTestID('submit-button'));
    
    expect(onSubmit).toHaveBeenCalled();
  });
});
```

## Troubleshooting

### OpenAI API Errors

**Issue**: "OpenAI API key is required"
- Solution: Set `EXPO_PUBLIC_OPENAI_API_KEY` environment variable

**Issue**: "Failed to generate message"
- Solution: Check your API key quota at https://platform.openai.com/account/usage

### AsyncStorage Errors

**Issue**: "Failed to save to storage"
- Solution: Ensure AsyncStorage is properly initialized

### RTL/Localization Issues

**Issue**: Text not showing RTL properly
- Solution: Ensure `I18nManager.isRTL` is set correctly before rendering

## Browser Testing on Web

The wizard supports web testing:

```bash
npm run web
```

**Note**: Some features like native text inputs may behave differently on web. Test thoroughly on actual devices.

## Best Practices

1. **Always validate on the server**: Client validation is for UX only
2. **Use HTTPS for API calls**: Never send sensitive data over HTTP
3. **Test on real devices**: Emulators may behave differently
4. **Handle network errors gracefully**: Provide clear feedback to users
5. **Monitor AI API costs**: OpenAI API calls consume credits
6. **Keep translations updated**: Ensure consistency across languages

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review example implementations in `app/wizard.tsx`
3. Check component prop types for usage details

## License

This wizard is part of the Social Support Application project.
