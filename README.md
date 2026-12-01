# Su Youyou — personal research website

A minimal, dependency-free researcher website for GitHub Pages. Home and the editable subpages share a navigation bar.

## Edit content without Codex

1. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
2. Select `suyouyoualan-sketch/su-youyou.github.io`.
3. Open **Website content → Subpages** and add an item. Enter a page title and a unique URL name using lowercase letters, numbers, and hyphens.
4. Choose **Timeline** to display a period beside each entry, or **Heading levels** to give each entry a level from 1 to 3. Arrange entries in the order you want them displayed.
5. Add files under **Page attachments** or under an entry’s **Entry attachments**. Add one attachment per file and enter its **Link display name**. These lists are optional.
6. Save the change. Pages CMS commits it to GitHub, and the subpage appears in the navigation after GitHub Pages updates.

New subpages use URLs such as `page.html?page=reading-list`. Keep the URL names `education` and `projects` to preserve the existing `education.html` and `projects.html` links.

The media output uses a relative path so uploaded files work when this repository is published as a GitHub Pages project site under `/su-youyou.github.io/`.

The **Edit site** link in the website footer opens Pages CMS. GitHub permissions protect editing; visitors can see the link but cannot change the repository.

## Local preview

From the repository root, run:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then check `http://127.0.0.1:8000/`. Content lives in `content/site.json`; the page contains no build step or package dependencies.
