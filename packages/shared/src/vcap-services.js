let services = null;

// Parses services from VCAP_SERVICES and caches it.
function getServices() {
  if (services) {
    return services;
  }

  if (process.env.VCAP_SERVICES) {
    services = JSON.parse(process.env.VCAP_SERVICES);
  }

  if (!services) {
    throw new Error('Could not parse VCAP_SERVICES.');
  }

  return services;
}

// Returns credentials for given service.
const getCredentials = (service) => {
  const services = getServices();
  let credentials = null;
  credentials = services[service]?.[0]?.credentials;

  if (!credentials) {
    throw new Error(
      `The application is not bound to a '${service}' service instance. Please bind and try again.`,
    );
  }

  return credentials;
};

// Returns uri of given service.
const getUri = (service) => {
  const credentials = getCredentials(service);

  return credentials.uri;
};

// Returns the hostname and port for the given service.
const getAddressInfo = (service) => {
  const url = new URL(getUri(service));
  const hostname = url.hostname;
  const port = url.port || (url.protocol === 'https:' ? '443' : '80');

  return { hostname, port };
};

export default {
  getCredentials,
  getAddressInfo,
  getUri,
};
