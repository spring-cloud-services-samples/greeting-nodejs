import axios from 'axios';
import express from 'express';
import { env, eureka } from '@greeting/shared';

class SimpleRoundRobin {
  constructor(eurekaClient) {
    this.eurekaClient = eurekaClient;
    this.index = 0;
  }

  next() {
    const instances =
      this.eurekaClient
        .getInstancesByAppId('GREETER-MESSAGES')
        ?.filter((instance) => instance.status === 'UP') || [];

    if (instances.length === 0) {
      return new Error('No instances of GREETER-MESSAGES available');
    }
    this.index = this.index % instances.length;
    const instance = instances[this.index];
    this.index++;
    return instance.hostName;
  }
}

const app = express();
const eurekaClient = await eureka.getClient(env.port);
const selector = new SimpleRoundRobin(eurekaClient);

app.get('/hello', async (req, res) => {
  const salutation = req.query.salutation || 'Hello';
  const name = req.query.name || 'Bob';

  const url = `https://${selector.next()}/greeting?salutation=${salutation}&name=${name}`;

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
