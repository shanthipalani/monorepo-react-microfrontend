import React from 'react';
import ReactDOM from 'react-dom';
import { RemoteContextProvider } from 'remoteContext/RemoteContextProvider';
import { Dashboard } from './Dashboard';
import './index.css';

const App = () => (
  <RemoteContextProvider debug={true}>
    <Dashboard />
  </RemoteContextProvider>
);

ReactDOM.render(<App />, document.getElementById('app'));
