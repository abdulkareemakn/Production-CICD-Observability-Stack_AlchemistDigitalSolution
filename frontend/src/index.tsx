import "@fontsource/domine/400.css";
import "@fontsource/domine/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@phosphor-icons/web/src/regular/style.css";
import "@phosphor-icons/web/src/bold/style.css";

import { render } from "@solidjs/web";

import App from "./App";
import "./styles.css";

render(() => <App />, document.getElementById("app")!);
