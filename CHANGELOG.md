# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Astro site: home, about, the Frequencies of Life project page with a build-time dependency graph, one page per active repo with its claims, posts with series navigation, RSS, sitemap and `robots.txt`.
- Build-time Open Graph images, schema.org JSON-LD, a post-build check of every page, and a dev.to export.
- Repo pages show how to install each published package (`cargo add`, `pip install`, `npm install`) with a link to its page on crates.io, PyPI or npm. The names come from `packages` in `registry.json`; a package whose registry is listed in `dev_packages` there gets the line for a development dependency (`cargo add --dev`, `npm install --save-dev`). The build stops on a malformed entry, and the post-build check fails if a page lacks a line.

### Fixed

- The list of facts at the top of a repo page no longer runs past the edge of a screen 320 pixels wide.

## [0.1.0] - 2026-11-07

### Added

- First release.
