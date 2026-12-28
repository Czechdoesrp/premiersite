# Texas City page draft and admin panel

A password-protected working copy of the Texas City store page. It is not the live site, and saving here does not change premierrents.com.

- `/` is the draft page
- `/admin.html` is the admin panel

## 1. Put it on GitHub

1. Unzip `texas-city-site.zip` on your computer.
2. On github.com, click **+** (top right), then **New repository**. Name it `texas-city-page`, choose **Private**, and create it.
3. On the empty repository page, click **uploading an existing file**.
4. Open the unzipped folder, select everything **inside** it, and drag it into the browser. `package.json` and `netlify.toml` must sit at the top level, not inside another folder.
5. Wait for the uploads to finish, then click **Commit changes**.

You should see: `netlify`, `public`, `README.md`, `netlify.toml`, `package.json`.

## 2. Put it on Netlify

1. In Netlify, choose **Add new project**, then **Import an existing project**, then **GitHub**.
2. Pick `texas-city-page`. If it isn't listed, give Netlify access to that repository when asked.
3. Leave the build settings alone. They come from `netlify.toml`.
4. Deploy. The site will say "Set ADMIN_PASSWORD in Netlify, then redeploy." That is expected.
5. Go to **Project configuration > Environment variables** and add:
   - `ADMIN_PASSWORD`: your password. Make it long and don't reuse one.
   - `VIEWER_PASSWORD`: a different one for people who should only look, such as the developers. Optional.
6. Go to **Deploys** and trigger a new deploy. Passwords only take effect after a new deploy.

Do not use Netlify's drag-and-drop deploy for this one. Saving needs the GitHub setup.
Never put the passwords in a GitHub file.

## 3. Use it

1. Open `https://YOUR-SITE.netlify.app/admin.html`.
2. Log in with username `admin` and your ADMIN_PASSWORD.
3. Pick a section on the left, or click it in the preview. Edit, then click **Save**.
4. To let someone look, send the site link with username `viewer` and the VIEWER_PASSWORD.
5. When finished, click **Export for developers**. You get the finished page and a list of every change.

Edits are stored in Netlify, not GitHub, so uploading new code later does not erase them.

## If something goes wrong

| What you see | What to do |
|---|---|
| "Set ADMIN_PASSWORD in Netlify" | Add the variable, then trigger a new deploy |
| Page not found | The files are inside an extra folder on GitHub. Upload them again at the top level |
| "This login can only view" | You are logged in as viewer. Open a private window and log in as admin |
| "Not saved" | Check the latest deploy in Netlify finished without errors, then try again |
| "Someone else saved" | Export your work, refresh, and make the change again |
