import axios from 'axios';
import express from 'express';
import env from './environment/index.js';
import eureka from './src/eureka.js';

const app = express();
const eurekaClient = await eureka.getClient(env.port);

const lookupService = () => {
  return eurekaClient.getInstancesByAppId('GREETER-MESSAGES')[0]?.hostName;
};

app.get('/hello', async (req, res) => {
  const salutation = req.query.salutation || 'Hello';
  const name = req.query.name || 'Bob';

  const url = `https://${lookupService()}/greeting?salutation=${salutation}&name=${name}`;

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
