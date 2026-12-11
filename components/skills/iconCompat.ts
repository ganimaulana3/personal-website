// Resolusi iconKey (tersimpan di DB) -> iconify icon id ("prefix:name").
// Semua icon dirender lewat @iconify/react — tidak ada lagi sistem icon
// terpisah (Devicon CSS/font, SVG hardcode per brand).

export const ICONIFY_KEY_PREFIX = "iconify:";
export const ICONIFY_KEY_REGEX = /^iconify:[a-z0-9-]+:[a-z0-9._-]+$/i;

const DEVICON_KEY_REGEX = /^devicon-[a-z0-9-]+$/i;

// iconKey PascalCase warisan (components/skills/SkillIcons.tsx & CustomIcons.tsx)
// -> iconify id. "DndKit" & "ReactDropzone" tidak punya padanan Iconify dan
// tidak dipakai di DB, jadi tidak dipetakan.
const LEGACY_ICON_MAP: Record<string, string> = {
  PHP: "devicon:php",
  TypeScript: "devicon:typescript",
  Laravel: "devicon:laravel",
  Nextjs: "devicon:nextjs",
  ReactIcon: "devicon:react",
  Vuejs: "devicon:vuejs",
  JavaScript: "devicon:javascript",
  Java: "devicon:java",
  Python: "devicon:python",
  CodeIgniter: "devicon-plain:codeigniter",
  Flutter: "devicon:flutter",
  Bootstrap: "devicon:bootstrap",
  Tailwind: "devicon:tailwindcss",
  MySQL: "devicon:mysql",
  PostgreSQL: "devicon:postgresql",
  Github: "devicon:github",
  GitHubMark: "simple-icons:github",
  Git: "devicon:git",
  VSCode: "devicon:vscode",
  Figma: "devicon:figma",
  Postman: "devicon:postman",
  Axios: "devicon-plain:axios",
  RadixUI: "simple-icons:radixui",
  Lucide: "simple-icons:lucide",
  Jose: "lucide:key-round",
  ServerActions: "lucide:server-cog",
  ApiRoutes: "lucide:webhook",
};

// Key devicon lama ("devicon-<nama>-<gaya>") yang tidak tersedia di prefix
// Iconify default untuk gayanya — hasil audit terhadap koleksi devicon &
// devicon-plain di @iconify/json. Di luar daftar ini, aturan prefix di bawah
// sudah diverifikasi mencakup seluruh key warisan.
const DEVICON_EXCEPTIONS: Record<string, string> = {
  "devicon-adonisjs-plain": "devicon:adonisjs",
  "devicon-aerospike-plain": "devicon:aerospike",
  "devicon-alpinejs-plain": "devicon:alpinejs",
  "devicon-anaconda-plain": "devicon:anaconda",
  "devicon-antdesign-plain": "devicon:antdesign",
  "devicon-apacheignite-line": "devicon:apacheignite",
  "devicon-apacheignite-plain": "devicon:apacheignite",
  "devicon-apachekafka-plain": "devicon:apachekafka",
  "devicon-apachespark-plain": "devicon:apachespark",
  "devicon-apex-plain": "devicon:apex",
  "devicon-apollographql-line": "devicon:apollographql",
  "devicon-apollographql-plain": "devicon:apollographql",
  "devicon-appcelerator-plain": "devicon:appcelerator",
  "devicon-apple-plain": "devicon:apple",
  "devicon-atom-plain": "devicon:atom",
  "devicon-ballerina-line": "devicon:ballerina",
  "devicon-ballerina-plain": "devicon:ballerina",
  "devicon-bamboo-plain": "devicon:bamboo",
  "devicon-biome-line": "devicon:biome",
  "devicon-biome-plain": "devicon:biome",
  "devicon-bitbucket-plain": "devicon:bitbucket",
  "devicon-blazor-line": "devicon:blazor",
  "devicon-blazor-plain": "devicon:blazor",
  "devicon-canva-plain": "devicon:canva",
  "devicon-carbon-plain": "devicon:carbon",
  "devicon-ceph-plain": "devicon:ceph",
  "devicon-chartjs-plain": "devicon:chartjs",
  "devicon-claudecode-plain": "devicon:claudecode",
  "devicon-clojure-line": "devicon:clojure",
  "devicon-clojure-plain": "devicon:clojure",
  "devicon-clojurescript-plain": "devicon:clojurescript",
  "devicon-cobol-plain": "devicon:cobol",
  "devicon-coffeescript-plain": "devicon:coffeescript",
  "devicon-composer-line": "devicon:composer",
  "devicon-composer-plain": "devicon:composer",
  "devicon-consul-plain": "devicon:consul",
  "devicon-corejs-plain": "devicon:corejs",
  "devicon-couchbase-plain": "devicon:couchbase",
  "devicon-cpanel-plain": "devicon:cpanel",
  "devicon-crystal-line": "devicon:crystal",
  "devicon-crystal-plain": "devicon:crystal",
  "devicon-d3js-plain": "devicon:d3js",
  "devicon-datadog-plain": "devicon:datadog",
  "devicon-datatables-line": "devicon:datatables",
  "devicon-denojs-plain": "devicon:denojs",
  "devicon-detaspace-line": "devicon:detaspace",
  "devicon-discloud-plain": "devicon:discloud",
  "devicon-ecto-plain": "devicon:ecto",
  "devicon-emailjs-plain": "devicon:emailjs",
  "devicon-expo-line": "devicon:expo",
  "devicon-expo-plain": "devicon:expo",
  "devicon-faunadb-line": "devicon:faunadb",
  "devicon-faunadb-plain": "devicon:faunadb",
  "devicon-flask-plain": "devicon:flask",
  "devicon-flyway-plain": "devicon:flyway",
  "devicon-framework7-plain": "devicon:framework7",
  "devicon-gitbook-line": "devicon:gitbook",
  "devicon-gitbook-plain": "devicon:gitbook",
  "devicon-gitea-plain": "devicon:gitea",
  "devicon-github-plain": "devicon:github",
  "devicon-gitkraken-plain": "devicon:gitkraken",
  "devicon-gnuradio-plain": "devicon:gnuradio",
  "devicon-handlebars-line": "devicon:handlebars",
  "devicon-handlebars-plain": "devicon:handlebars",
  "devicon-harvester-plain": "devicon:harvester",
  "devicon-helm-line": "devicon:helm",
  "devicon-helm-plain": "devicon:helm",
  "devicon-idris-plain": "devicon:idris",
  "devicon-ie10-plain": "devicon:ie10",
  "devicon-ifttt-plain": "devicon:ifttt",
  "devicon-influxdb-plain": "devicon:influxdb",
  "devicon-jamstack-plain": "devicon:jamstack",
  "devicon-jule-plain": "devicon:jule",
  "devicon-junie-plain": "devicon:junie",
  "devicon-k3os-line": "devicon:k3os",
  "devicon-k3os-plain": "devicon:k3os",
  "devicon-k3s-plain": "devicon:k3s",
  "devicon-k6-plain": "devicon:k6",
  "devicon-kaggle-plain": "devicon:kaggle",
  "devicon-kalilinux-line": "devicon:kalilinux",
  "devicon-kalilinux-plain": "devicon:kalilinux",
  "devicon-knexjs-plain": "devicon:knexjs",
  "devicon-laminas-line": "devicon:laminas",
  "devicon-laminas-plain": "devicon:laminas",
  "devicon-laraveljetstream-plain": "devicon:laraveljetstream",
  "devicon-latex-plain": "devicon:latex",
  "devicon-liquibase-plain": "devicon:liquibase",
  "devicon-lumen-plain": "devicon:lumen",
  "devicon-magento-line": "devicon:magento",
  "devicon-magento-plain": "devicon:magento",
  "devicon-mariadb-plain": "devicon:mariadb",
  "devicon-markdown-plain": "devicon:markdown",
  "devicon-mattermost-plain": "devicon:mattermost",
  "devicon-mithril-line": "devicon:mithril",
  "devicon-mithril-plain": "devicon:mithril",
  "devicon-moleculer-plain": "devicon:moleculer",
  "devicon-monogame-line": "devicon:monogame",
  "devicon-monogame-plain": "devicon:monogame",
  "devicon-motion-plain": "devicon:motion",
  "devicon-ngrok-line": "devicon:ngrok",
  "devicon-nomad-plain": "devicon:nomad",
  "devicon-nuxt-plain": "devicon:nuxt",
  "devicon-ollama-plain": "devicon:ollama",
  "devicon-openstack-plain": "devicon:openstack",
  "devicon-opnsense-line": "devicon:opnsense",
  "devicon-opnsense-plain": "devicon:opnsense",
  "devicon-oracle-plain": "devicon:oracle",
  "devicon-ory-plain": "devicon:ory",
  "devicon-payloadcms-plain": "devicon:payloadcms",
  "devicon-pfsense-plain": "devicon:pfsense",
  "devicon-phoenix-plain": "devicon:phoenix",
  "devicon-portainer-plain": "devicon:portainer",
  "devicon-processwire-plain": "devicon:processwire",
  "devicon-prometheus-line": "devicon:prometheus",
  "devicon-prometheus-plain": "devicon:prometheus",
  "devicon-pulsar-plain": "devicon:pulsar",
  "devicon-pytorch-plain": "devicon:pytorch",
  "devicon-qiskit-plain": "devicon:qiskit",
  "devicon-qt-plain": "devicon:qt",
  "devicon-qtest-plain": "devicon:qtest",
  "devicon-rabbitmq-plain": "devicon:rabbitmq",
  "devicon-railway-line": "devicon:railway",
  "devicon-railway-plain": "devicon:railway",
  "devicon-rancher-line": "devicon:rancher",
  "devicon-rancher-plain": "devicon:rancher",
  "devicon-ravendb-line": "devicon:ravendb",
  "devicon-ravendb-plain": "devicon:ravendb",
  "devicon-react-plain": "devicon:react",
  "devicon-reactbootstrap-plain": "devicon:reactbootstrap",
  "devicon-reactnavigation-plain": "devicon:reactnavigation",
  "devicon-readthedocs-line": "devicon:readthedocs",
  "devicon-readthedocs-plain": "devicon:readthedocs",
  "devicon-redux-plain": "devicon:redux",
  "devicon-remix-line": "devicon:remix",
  "devicon-remix-plain": "devicon:remix",
  "devicon-replit-plain": "devicon:replit",
  "devicon-rockylinux-plain": "devicon:rockylinux",
  "devicon-sass-plain": "devicon:sass",
  "devicon-scaleway-line": "devicon:scaleway",
  "devicon-scaleway-plain": "devicon:scaleway",
  "devicon-selenium-plain": "devicon:selenium",
  "devicon-sema-plain": "devicon:sema",
  "devicon-sentry-plain": "devicon:sentry",
  "devicon-shadcn-original": "simple-icons:shadcnui",
  "devicon-socketio-plain": "devicon:socketio",
  "devicon-sonarqube-line": "devicon:sonarqube",
  "devicon-sonarqube-plain": "devicon:sonarqube",
  "devicon-sourcetree-plain": "devicon:sourcetree",
  "devicon-splunk-plain-wordmark": "devicon:splunk-wordmark",
  "devicon-ssh-plain": "devicon:ssh",
  "devicon-stackblitz-line": "devicon:stackblitz",
  "devicon-stackblitz-plain": "devicon:stackblitz",
  "devicon-stata-plain-wordmark": "devicon:stata-wordmark",
  "devicon-stimulus-plain": "devicon:stimulus",
  "devicon-subversion-plain": "devicon:subversion",
  "devicon-sulu-line": "devicon:sulu",
  "devicon-sulu-plain": "devicon:sulu",
  "devicon-swiper-plain": "devicon:swiper",
  "devicon-symfony-plain": "devicon:symfony",
  "devicon-systemverilog-plain": "devicon:systemverilog",
  "devicon-tailwindcss-plain": "devicon:tailwindcss",
  "devicon-teleport-line": "devicon:teleport",
  "devicon-teleport-plain": "devicon:teleport",
  "devicon-tensorflow-line": "devicon:tensorflow",
  "devicon-tenzir-line": "devicon:tenzir",
  "devicon-tenzir-plain": "devicon:tenzir",
  "devicon-terramate-plain": "devicon:terramate",
  "devicon-testrail-plain": "devicon:testrail",
  "devicon-tigerbeetle-line": "devicon:tigerbeetle",
  "devicon-tigerbeetle-plain": "devicon:tigerbeetle",
  "devicon-titaniumsdk-plain": "devicon:titaniumsdk",
  "devicon-tomcat-line": "devicon:tomcat",
  "devicon-towergit-plain": "devicon:towergit",
  "devicon-traefikmesh-line": "devicon:traefikmesh",
  "devicon-traefikmesh-plain": "devicon:traefikmesh",
  "devicon-traefikproxy-line": "devicon:traefikproxy",
  "devicon-traefikproxy-plain": "devicon:traefikproxy",
  "devicon-turbo-plain": "devicon:turbo",
  "devicon-twilio-plain": "devicon:twilio",
  "devicon-twitter-plain": "devicon:twitter",
  "devicon-unrealengine-plain": "devicon:unrealengine",
  "devicon-uv-line": "devicon:uv",
  "devicon-uv-plain": "devicon:uv",
  "devicon-vaadin-plain": "devicon:vaadin",
  "devicon-vault-plain": "devicon:vault",
  "devicon-veevalidate-line": "devicon:veevalidate",
  "devicon-veevalidate-plain": "devicon:veevalidate",
  "devicon-vercel-line": "devicon:vercel",
  "devicon-vercel-plain": "devicon:vercel",
  "devicon-verilog-plain": "devicon:verilog",
  "devicon-vite-plain": "devicon:vite",
  "devicon-vulkan-line": "devicon:vulkan",
  "devicon-wasm-plain": "devicon:wasm",
  "devicon-webgl-plain": "devicon:webgl",
  "devicon-windows11-plain": "devicon:windows11",
  "devicon-windows8-plain": "devicon:windows8",
  "devicon-wireguard-line": "devicon:wireguard",
  "devicon-wireguard-plain": "devicon:wireguard",
  "devicon-xamarin-plain": "devicon:xamarin",
  "devicon-yarn-line": "devicon:yarn",
  "devicon-yarn-plain": "devicon:yarn",
  "devicon-zed-plain": "devicon:zed",
  "devicon-zig-plain": "devicon:zig",
};

// "devicon-<nama>-<gaya>[-wordmark]" -> "<prefix>:<nama>[-wordmark]".
// Gaya "original" -> koleksi devicon (berwarna), "plain"/"line" -> devicon-plain.
function normalizeDeviconKey(key: string): string | null {
  const exception = DEVICON_EXCEPTIONS[key];
  if (exception) return exception;

  let rest = key.slice("devicon-".length);
  let wordmark = false;
  if (rest.endsWith("-wordmark")) {
    wordmark = true;
    rest = rest.slice(0, -"-wordmark".length);
  }
  const styleMatch = rest.match(/-(plain|original|line)$/);
  const style = styleMatch ? styleMatch[1] : "original";
  if (styleMatch) rest = rest.slice(0, -styleMatch[0].length);
  if (!rest) return null;

  const name = rest + (wordmark ? "-wordmark" : "");
  const prefix = style === "original" ? "devicon" : "devicon-plain";
  return `${prefix}:${name}`;
}

// iconKey -> iconify id ("prefix:name"), atau null jika tidak dikenal.
export function resolveIconifyId(
  key: string | null | undefined
): string | null {
  if (!key) return null;
  if (key.startsWith(ICONIFY_KEY_PREFIX)) {
    return ICONIFY_KEY_REGEX.test(key)
      ? key.slice(ICONIFY_KEY_PREFIX.length)
      : null;
  }
  const legacy = LEGACY_ICON_MAP[key];
  if (legacy) return legacy;
  if (DEVICON_KEY_REGEX.test(key)) return normalizeDeviconKey(key);
  return null;
}

// Validasi iconKey saat menyimpan dari admin. Menerima format kanonik
// "iconify:..." plus seluruh key warisan yang masih ada di DB.
export function isKnownIconKey(key: string | null | undefined): boolean {
  if (!key) return false;
  return (
    ICONIFY_KEY_REGEX.test(key) ||
    Object.prototype.hasOwnProperty.call(LEGACY_ICON_MAP, key) ||
    DEVICON_KEY_REGEX.test(key)
  );
}
