import express from 'express';
import { env, eureka } from '@greeting/shared';

const app = express();
const eurekaClient = await eureka.getClient(env.port);

app.get('/greeting', async (req, res) => {
  const salutation = req.query.salutation || 'Hello';
  const name = req.query.name || 'Bob';

  res.send(`${salutation}, ${name}!`);
});

app.listen(env.port, '0.0.0.0', () => {
  console.log(`Server listening on port ${env.port}`);

  eurekaClient.start((e) => {
    console.log(e || 'complete');
  });
});
