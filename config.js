// DigiSign Configuration - Replace with your actual values
const CONFIG = {
  API: {
    LOOKUP_ENDPOINT: 'https://your-api.com/api/client/lookup',
    SIGNATURE_ENDPOINT: 'https://your-api.com/api/client-signature/update',
    API_KEY: 'your-api-key-here' // Replace with actual key
  },
  NRC_PATTERN: /^[A-Z0-9]{8,12}$/ // Example NRC validation regex
};

export default CONFIG;
