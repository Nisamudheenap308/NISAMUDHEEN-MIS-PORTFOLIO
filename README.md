# Nisamudheen Aliparampil: portfolio website

Static site (HTML, CSS, JavaScript). No build step.

## Publish
1. Create a GitHub repository and upload everything in this folder.
2. In Vercel choose **Add New > Project**, import the repository, leave all build settings empty, and click **Deploy**.

## Edit
- Contact details, availability text, form endpoint: top of `js/main.js` (CONFIG).
- Work history, education, wording: `index.html`.
- Dashboards: the `DASH` array in `js/main.js` (eight dashboards, all fictional AED data; the numbers sit at the top of each dashboard function).
- Sample projects: `P` array in `js/main.js`. All are fictional and labelled illustrative.
- CV download: add your PDF as `assets/Nisamudheen-Aliparampil-CV.pdf` (the button links to it).
- Contact form: create a free form at formspree.io, paste its URL into `formEndpoint`. Until then the form opens the visitor's email app. A hidden honeypot field and a timing check block basic spam.
- Power BI and SQL are shown as "Developing". Change the level in `TOOLS` once that is true.
