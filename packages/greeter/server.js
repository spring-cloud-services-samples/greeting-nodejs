import axios from 'axios';
import express from 'express';
import { env, eureka } from '@greeting/shared';

const app = express();
const eurekaClient = await eureka.getClient(env.port);

const serviceHost = () => {
  const instances =
    eurekaClient
      .getInstancesByAppId('GREETER-MESSAGES')
      ?.filter((instance) => instance.status === 'UP') || [];

  if (instances.length === 0) {
    throw new Error('No instances of GREETER-MESSAGES available');
  }

  return instances[0].hostName;
};

app.get('/hello', async (req, res) => {
  const salutation = req.query.salutation || 'Hello';
  const name = req.query.name || 'Bob';

  const url = `https://${serviceHost()}/greeting?salutation=${salutation}&name=${name}`;

  const response = await axios.get(`${url}`, {
    headers: {
      Accept: 'text/plain',
    },
  });

  res.send(response.data);
});

app.listen(env.port, '0.0.0.0', () => {
  console.log(`Server listening on port ${env.port}`);

  eurekaClient.start((e) => {
    console.log(e || 'complete');
  });
});
