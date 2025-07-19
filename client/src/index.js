// client/src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client'; // For React 18+
import './index.css';
import App from './App';

import { Provider } from 'react-redux'; // Import Provider
import store from './redux/store'; // Import your Redux store

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}> {/* Wrap your App with Provider and pass the store */}
      <App />
    </Provider>
  </React.StrictMode>
);
