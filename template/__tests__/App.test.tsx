import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('mounts the application foundation', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  await ReactTestRenderer.act(async () => {
    renderer?.unmount();
  });
});
