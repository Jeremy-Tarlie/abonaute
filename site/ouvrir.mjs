// Construit le site et l'ouvre sur cet ordinateur seulement : http://localhost:8765
// Garder ce port : le navigateur range les abonnements par adresse.
import './construire.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dossier = fileURLToPath(new URL('../dist/site', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

createServer(async (demande, reponse) => {
  try {
    const chemin = decodeURIComponent(new URL(demande.url, 'http://localhost').pathname);
    const fichier = join(dossier, chemin === '/' ? 'index.html' : chemin);
    if (!fichier.startsWith(dossier + sep)) throw new Error('hors du site');
    const contenu = await readFile(fichier);
    reponse.writeHead(200, { 'Content-Type': (TYPES[extname(fichier)] || 'application/octet-stream') + '; charset=utf-8' }).end(contenu);
  } catch (e) { reponse.writeHead(404).end(); }
}).listen(8765, '127.0.0.1', () => console.log('Ouvre http://localhost:8765 (Ctrl+C pour arrêter)')); // 127.0.0.1 : invisible depuis le réseau
