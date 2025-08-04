import express from 'express';
import { env, eureka } from '@greeting/shared';

const app = express();
const eurekaClient = await eureka.getClient(env.port);

// Counter for round-robin load balancing
let instanceCounter = 0;

const getServiceInstance = () => {
  const instances =
    eurekaClient
      .getInstancesByAppId('GREETER-MESSAGES')
      ?.filter((instance) => instance.status === 'UP') || [];

  if (instances.length === 0) {
    throw new Error('No instances of GREETER-MESSAGES available');
  }

  const selectedInstance = instances[instanceCounter % instances.length];
  instanceCounter = (instanceCounter + 1) % instances.length;

  return selectedInstance.hostName;
};

app.get('/hello', async (req, res) => {
  const salutation = req.query.salutation || 'Hello';
  const name = req.query.name || 'Bob';

  const url = `https://${getServiceInstance()}/greeting?salutation=${salutation}&name=${name}`;

  const response = await fetch(`${url}`, {
    headers: {
      Accept: 'text/plain',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  res.send(await response.text());
});

app.listen(env.port, '0.0.0.0', () => {
  console.log(`Server listening on port ${env.port}`);

  eurekaClient.start((e) => {
    console.log(e || 'complete');
  });
});
