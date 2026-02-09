import React from "react";
import ReactDOM from "react-dom";
import { RemoteContextProvider } from "remoteContext/RemoteContextProvider";
import { Testimonials } from './components/Testimonials';

import "./index.css";

import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

const theme = createTheme();

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <RemoteContextProvider debug={true}>
      <div>
        <Testimonials />
      </div>
    </RemoteContextProvider>
  </ThemeProvider>
);
ReactDOM.render(<App />, document.getElementById("app"));
