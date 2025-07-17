import { ClientCredentials } from 'simple-oauth2';
import services from './vcap-services.js';

const credentials = services.getCredentials('p.service-registry');

const client = new ClientCredentials({
  client: {
    id: credentials.client_id,
    secret: credentials.client_secret,
  },
  auth: {
    tokenHost: credentials.access_token_uri.replace('/oauth/token', ''),
    tokenPath: '/oauth/token',
  },
});

let token = null;

// Requests an access token from the UAA server using client credentials.
const getAccessToken = async () => {
  // If token is not set or expired, request a new one.
  if (!token || token.expired(3)) {
    try {
      token = await client.getToken();
    } catch (error) {
      console.error('Failed to get access token', error.message);
      throw error;
    }
  }

  return token.token.access_token;
};

export default {
  getAccessToken,
};
