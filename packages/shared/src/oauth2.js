import services from './vcap-services.js';

const credentials = services.getCredentials('p.service-registry');

let token = null;

// Checks if token is expired or will be expired in given window.
const expired = (token, expirationWindowSeconds = 0) => {
  return (
    !token ||
    token.expires_at - (Date.now() + expirationWindowSeconds * 1000) <= 0
  );
};

// Requests an access token from the UAA server using client credentials.
const getAccessToken = async () => {
  // If token is not set or expired, request a new one.
  if (!token || expired(token, 10)) {
    const response = await fetch(credentials.access_token_uri, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${credentials.client_id}:${credentials.client_secret}`).toString('base64')}`,
      },
      body: new URLSearchParams({ grant_type: 'client_credentials' }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    token = {
      access_token: data.access_token,
      expires_at: Date.now() + data.expires_in * 1000,
    };
  }

  return token.access_token;
};

export default {
  getAccessToken,
};
