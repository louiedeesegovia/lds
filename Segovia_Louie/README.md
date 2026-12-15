# Louie Dee Segovia: JSON-Driven Portfolio

IT 110 Final Project, a personal portfolio built with HTML5, CSS3 and vanilla JavaScript. Every piece of content (profile, skills, projects, education, festival recognition, contact links, footer) is loaded from `data/portfolio.json` with `fetch()` and rendered into the page with DOM manipulation.

- **Author:** Louie Dee Segovia
- **Course / Section:** IT 110, [add your section]
- **GitHub repository:** [add your public repository URL]
- **Live site (GitHub Pages):** [add your GitHub Pages URL]

## Description

A dark, editorial portfolio for a filmmaker, video editor and Computer Science student from Butuan City, Philippines. It presents two festival short films (Setting Sonder, Lucis in Umbra), festival recognition, skills, education and contact links.

## Technologies

HTML5 · CSS3 (Flexbox, Grid, custom properties, media queries) · vanilla JavaScript (`fetch`, `async/await`, DOM APIs, IntersectionObserver, `<dialog>`) · static JSON. No frameworks or libraries.

## Features

Data and rendering
- `fetch('data/portfolio.json')`, `response.ok` check, `response.json()`, `try/catch`
- Loading spinner while the JSON loads, and a readable error message with a "Try again" button if it fails
- Seven arrays rendered with `map()`: skills, projects, social links, education, recognition, stats, interests
- Adding an item to any array in the JSON needs no change to `index.html` or `script.js`

Interactive features (beyond loading and rendering)
1. Project filter, with category buttons generated from the data
2. Dark / light theme toggle, remembered with `localStorage` and defaulting to the system setting
3. Mobile hamburger menu
4. Active navigation link that follows the section you are viewing
5. Back-to-top button
6. Image lightbox for posters and festival graphics, using the native `<dialog>` element
7. Scroll-reveal animation and animated skill bars (respects "reduce motion")

Accessibility and layout
- Semantic `header`, `nav`, `main`, `section`, `article`, `footer`, with a skip link
- Visible keyboard focus, descriptive `alt` text on every image, real `<button>` and `<a>` controls
- Flexbox and Grid layouts with breakpoints at 960px, 860px, 700px and 600px, and no horizontal scrolling

## Folder structure

```
Segovia_Louie/
├── index.html
├── README.md
├── data/
│   └── portfolio.json
├── css/
│   └── style.css
├── js/
│   └── script.js
├── images/
│   ├── profile.jpg
│   ├── project1.jpg, project2.jpg
│   └── recognition1.jpg ... recognition4.jpg
```

## Run locally

Browsers block `fetch()` for files opened straight from a folder, so use a tiny local server:

```
python -m http.server 8000
```

then open http://localhost:8000.

## Deploy to GitHub Pages

1. Create a public repository, for example `segovia-louie-portfolio`.
2. Upload the contents of this folder so that `index.html` is in the repository root.
3. Go to Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Open `https://<username>.github.io/<repository-name>/` and check that the content loads. All paths are relative, so it works under the repository subpath.

## The data-driven test

To add a project, open `data/portfolio.json`, add an object to the `projects` array with `title`, `category`, `year`, `description`, `image`, `imageAlt`, `orientation`, `technologies` (array), `link` and `linkLabel`, save, and refresh. The new card appears, and a new `category` gets its own filter button automatically.

## Credits

- Film posters (Lucis in Umbra, Setting Sonder): the author's own work.
- Festival graphics in the Recognition section belong to their organizers (Balangay Independent Film and Theater Festival, SineBalangay) and are shown because they list the author's films.
- This site's code, and the project images were produced with the help of Claude (Anthropic's AI assistant). The author reviewed and can explain the code.
- Fonts: Bebas Neue and DM Sans from Google Fonts.
