import React from "react";
import ReactDOM from "react-dom";
import { RemoteContextProvider } from "remoteContext/RemoteContextProvider";
import { Pricing } from "./components/Pricing";

import "./index.css";

const App = () => (
  <RemoteContextProvider debug={true}>
    <div>
      <Pricing />
    </div>
  </RemoteContextProvider>
);
ReactDOM.render(<App />, document.getElementById("app"));
