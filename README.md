# The Open Shelf — prototype

A static, GitHub Pages-ready resource collection for librarians, faculty, and instructional designers.

## Project structure

```text
open-shelf-prototype/
├── index.html              # Page structure and content sections
├── assets/
│   ├── styles.css          # Visual design and responsive layout
│   └── app.js              # Search, filters, bookshelf and list views, detail dialog
├── data/
│   └── resources.json      # Resource records; add/edit resources here
└── README.md
```

## Run locally

Because the page loads `data/resources.json` with `fetch()`, open it through a local web server rather than double-clicking `index.html`.

If Python is installed, open a terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a new GitHub repository, for example `open-shelf`.
2. Upload the contents of this folder (make sure `index.html` is at the repository root).
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

## Add a resource

Edit `data/resources.json` and add another object to the array. Keep each `id` unique. The page automatically builds cards, filters, detail views, and the pathway from this data.

Fields:
- `id`: unique lowercase identifier
- `title`, `creator`, `year`
- `type`, `topics`, `level`, `time`
- `license`: state what the source says; use "Varies by item" where appropriate
- `access`: distinguish free access from open licensing
- `url`, `description`, `pathway`, `verified`, `notes`

## Important curation note

This is a prototype, not a completed rights audit. The starter records are intended as leads for further verification. Check that each URL works and inspect the rights statement for the exact item or edition before describing it as openly licensed or recommending reuse. A free-to-access resource is not necessarily an OER.

## Next improvements

- Add license-type filters and explicit 5R permissions fields.
- Add a structured review workflow (reviewer, review date, status).
- Add link checking and an export-to-CSV feature.
- Add a short methodology and inclusion criteria page.
- Add accessibility testing with keyboard-only use and a screen reader.
