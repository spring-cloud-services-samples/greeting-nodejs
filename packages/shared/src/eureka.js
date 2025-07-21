import services from './vcap-services.js';
import application from './vcap-application.js';
import oauth2 from './oauth2.js';
import { Eureka } from 'eureka-js-client';

const addressInfo = services.getAddressInfo('p.service-registry');

// Initializes and returns a Eureka client.
const getClient = async (port) => {
  const client = new Eureka({
    // Auth configuration
    requestMiddleware: async (requestOpts, done) => {
      requestOpts.auth = {
        bearer: await oauth2.getAccessToken(),
      };
      done(requestOpts);
    },
    // application instance information
    instance: {
      app: application.getName(),
      hostName: application.getHostname(),
      ipAddr: application.getInternalIpAddress(),
      instanceId: `${application.getHostname()}:${application.getInstanceId() || '0'}`,
      port: {
        $: port,
        '@enabled': true,
      },
      securePort: {
        $: port,
        '@enabled': true,
      },
      vipAddress: 'UNKNOWN',
      dataCenterInfo: {
        '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
        name: 'MyOwn',
      },
    },
    // eureka information
    eureka: {
      host: addressInfo.hostname,
      port: addressInfo.port,
      ssl: true,
      servicePath: '/eureka/apps/',
    },
  });

  client.logger.level('debug');
  return client;
};

export default {
  getClient,
};
