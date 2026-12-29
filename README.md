# CodeAlpha Social Media Platform

A beginner-friendly full-stack social platform built with HTML, CSS, JavaScript, Node.js, Express and a persistent JSON data store.

## Features
- Registration and login (passwords hashed with bcrypt)
- Editable profile name/avatar bio
- Create posts
- Like/unlike posts
- Comment on posts
- Discover and follow other registered users
- JWT-protected write actions

## Run on Windows 11
1. Install Node.js LTS from https://nodejs.org/ and VS Code from https://code.visualstudio.com/.
2. Open this project folder in VS Code.
3. Open Terminal > New Terminal.
4. Run `npm install`.
5. Run `npm start`.
6. Open http://localhost:3001 in Chrome.

The first run creates `data.json`. Register at least two test accounts in separate browser sessions to try the follow feature.
For public deployment, set a strong `JWT_SECRET`, use HTTPS and a managed database with backups. This starter uses a local JSON data store for easy setup and is intended for learning/demo use.
