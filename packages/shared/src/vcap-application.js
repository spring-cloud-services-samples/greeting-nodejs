let application = null;

// Parses application from VCAP_APPLICATION and caches it.
function getApplication() {
  if (application) {
    return application;
  }

  if (process.env.VCAP_APPLICATION) {
    application = JSON.parse(process.env.VCAP_APPLICATION);
  }

  if (!application) {
    throw new Error('Could not parse VCAP_APPLICATION.');
  }

  return application;
}

// Returns the application name from VCAP_APPLICATION.
const getName = () => {
  return getApplication()?.name;
};

// Returns the applicaiton hostname from VCAP_APPLICATION.
const getHostname = () => {
  return getApplication()?.uris[0];
};

// Returns the application instance ID from VCAP_APPLICATION.
const getInstanceId = () => {
  return getApplication()?.instance_id;
};

// Returns the application intenal IP Address.
const getInternalIpAddress = () => {
  return process.env.CF_INSTANCE_INTERNAL_IP;
};

export default {
  getName,
  getHostname,
  getInstanceId,
  getInternalIpAddress,
};
