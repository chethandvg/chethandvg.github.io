// SPDX-License-Identifier: Apache-2.0
// How the package names of a registry.json entry become install lines and links to their
// registries. Plain JavaScript in one place: the repo pages show these lines, sync-data checks
// the entry and check-dist checks that every built page shows them.
export const REGISTRIES = [
  { id: 'crates', language: 'Rust', site: 'crates.io', install: 'cargo add', dev: '--dev', url: (name) => `https://crates.io/crates/${name}` },
  { id: 'pypi', language: 'Python', site: 'PyPI', install: 'pip install', url: (name) => `https://pypi.org/project/${name}/` },
  { id: 'npm', language: 'JavaScript', site: 'npm', install: 'npm install', dev: '--save-dev', url: (name) => `https://www.npmjs.com/package/${name}` },
];
const byId = new Map(REGISTRIES.map((r) => [r.id, r]));
// What the three registries allow in a name, with npm's optional scope. None of it needs escaping in HTML.
const NAME = /^(@[\w.~-]+\/)?[\w.~-]+$/;

/**
 * What is wrong with `packages` and `dev_packages` of a registry entry, as a list of messages;
 * [] when nothing is. `packages` gives the name on each registry. `dev_packages` lists the
 * registries whose package is installed as a development dependency, such as a test runner.
 */
export function packageErrors({ packages = {}, dev_packages: dev = [] }) {
  if (packages === null || typeof packages !== 'object' || Array.isArray(packages)) {
    return [`packages must be an object such as {"crates": "name"}, not ${JSON.stringify(packages)}`];
  }
  if (!Array.isArray(dev)) return [`dev_packages must be a list such as ["crates"], not ${JSON.stringify(dev)}`];
  return [
    ...Object.entries(packages).flatMap(([id, name]) => [
      ...(byId.has(id) ? [] : [`packages: unknown registry "${id}" (known: ${[...byId.keys()].join(', ')})`]),
      ...(typeof name === 'string' && NAME.test(name) ? [] : [`packages: the ${id} name must be a package name, not ${JSON.stringify(name)}`]),
    ]),
    ...dev.flatMap((id) => [
      ...(typeof id === 'string' && Object.hasOwn(packages, id) ? [] : [`dev_packages: ${JSON.stringify(id)} is not a key of packages`]),
      ...(byId.has(id) && !byId.get(id).dev ? [`dev_packages: ${id} has no form for a development dependency`] : []),
    ]),
  ];
}

/** The install lines of a registry entry, in the order above; [] for a repo that publishes no package. */
export const installs = ({ packages = {}, dev_packages: dev = [] }) =>
  REGISTRIES.filter((r) => packages[r.id]).map((r) => ({
    id: r.id,
    language: r.language,
    site: r.site,
    name: packages[r.id],
    command: [r.install, ...(dev.includes(r.id) ? [r.dev] : []), packages[r.id]].join(' '),
    url: r.url(packages[r.id]),
  }));
