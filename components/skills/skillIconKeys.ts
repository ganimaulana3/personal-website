import * as SkillIcons from "./SkillIcons";
import { DEVICON_ICON_KEYS } from "./deviconIconKeys";
import { ICONIFY_KEY_REGEX } from "./skillIconConstants";

const POPULAR_DEVICON_KEYS = [
  "devicon-typescript-original",
  "devicon-javascript-plain",
  "devicon-react-original",
  "devicon-nextjs-plain",
  "devicon-vuejs-plain",
  "devicon-angular-plain",
  "devicon-svelte-plain",
  "devicon-solidjs-plain",
  "devicon-astro-plain",
  "devicon-nuxtjs-plain",
  "devicon-nodejs-plain",
  "devicon-denojs-original",
  "devicon-bun-plain",
  "devicon-go-plain",
  "devicon-rust-plain",
  "devicon-python-plain",
  "devicon-java-plain",
  "devicon-kotlin-plain",
  "devicon-swift-plain",
  "devicon-dart-plain",
  "devicon-flutter-plain",
  "devicon-c-original",
  "devicon-cplusplus-plain",
  "devicon-csharp-plain",
  "devicon-dotnetcore-plain",
  "devicon-php-plain",
  "devicon-ruby-plain",
  "devicon-html5-plain",
  "devicon-css3-plain",
  "devicon-sass-plain",
  "devicon-tailwindcss-original",
  "devicon-bootstrap-plain",
  "devicon-docker-plain",
  "devicon-kubernetes-plain",
  "devicon-nginx-original",
  "devicon-terraform-plain",
  "devicon-ansible-plain",
  "devicon-github-original",
  "devicon-gitlab-plain",
  "devicon-git-plain",
  "devicon-postgresql-plain",
  "devicon-mysql-original",
  "devicon-mongodb-plain",
  "devicon-redis-plain",
  "devicon-sqlite-plain",
  "devicon-prisma-plain",
  "devicon-supabase-plain",
  "devicon-firebase-plain",
  "devicon-amazonwebservices-plain",
  "devicon-googlecloud-plain",
  "devicon-azure-plain",
  "devicon-vercel-plain",
  "devicon-netlify-plain",
  "devicon-cloudflare-plain",
  "devicon-railway-plain",
  "devicon-digitalocean-plain",
  "devicon-graphql-plain",
  "devicon-trpc-plain",
  "devicon-reactrouter-plain",
  "devicon-redux-plain",
  "devicon-zustand-plain",
  "devicon-vitejs-plain",
  "devicon-webpack-plain",
  "devicon-npm-plain",
  "devicon-pnpm-plain",
  "devicon-yarn-plain",
];

const DEVICON_ICON_KEY_SET = new Set<string>(DEVICON_ICON_KEYS);
const POPULAR_DEVICON_KEY_SET = new Set<string>(POPULAR_DEVICON_KEYS);

export const SKILL_ICON_KEYS = [
  ...Object.keys(SkillIcons)
    .filter((key) => /^[A-Z]/.test(key))
    .sort((a, b) => a.localeCompare(b)),
  ...POPULAR_DEVICON_KEYS,
  ...DEVICON_ICON_KEYS.filter((key) => !POPULAR_DEVICON_KEY_SET.has(key)),
];

export function isSkillIconKey(key: string | null | undefined): boolean {
  if (!key) return false;
  return Boolean(
    (/^[A-Z]/.test(key) &&
      Object.prototype.hasOwnProperty.call(SkillIcons, key)) ||
      DEVICON_ICON_KEY_SET.has(key) ||
      ICONIFY_KEY_REGEX.test(key)
  );
}
