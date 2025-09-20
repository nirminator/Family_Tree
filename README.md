# Family Tree

An interactive single-page web app for visualising a family tree, adding new relatives, and editing their biographical details. The layout is inspired by the reference design provided in the task description.

## Getting started

The project is framework-free and can be hosted as static files. During development you can use any local web server; for example, Python's built-in HTTP server:

```bash
python -m http.server 4173
```

Then open <http://localhost:4173> in your browser.

## Features

- View a multi-generation family tree with an expandable layout.
- Add new relatives as parents or children of existing members.
- Edit the stored details (name, birth year, death year, notes, gender) of any person.
- Data persists in the browser via `localStorage` and can be exported to JSON.
- Reset the tree back to the bundled sample data at any time.

## File overview

- `index.html` – Root HTML document that wires everything together.
- `styles.css` – Styling for the dark-mode interface, tree layout, and modals.
- `app.js` – All interactive behaviour, including rendering, state management, and persistence.
