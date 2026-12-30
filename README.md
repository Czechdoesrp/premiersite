# Texas City page draft and admin panel

A password-protected working copy of the Texas City store page. It is not the live site, and saving here does not change premierrents.com.

- `/` is the draft page
- `/application/` is the online application form
- `/service/` is the service request form
- `/admin.html` is the admin panel

## Updating a site you already set up

1. Unzip the new `texas-city-site.zip`.
2. Open your `texas-city-page` repository on GitHub. Click **Add file**, then **Upload files**.
3. Drag in everything **inside** the unzipped folder and click **Commit changes**. Files with the same name are replaced.
4. Netlify deploys the update by itself. Your saved edits and passwords stay.

First time? Start here:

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
5. When finished, click **Export for developers**. You get the page, the application form, the videos and a list of every change. Keep the files together in one folder.

### Applications

Submitted forms show up under **Applications** in the admin panel. Only the admin login can see them. Open one and click **Download PDF**, or use **Download all as PDF** for one file with everyone in it. Service requests work the same way.

The form is for testing while this site is a draft. Before real customers use it, get the company's approval for where their personal information is stored and who can see it.

### Spanish

Visitors choose **English | Español** at the top of the page. Open **Spanish** in the admin panel to edit the wording. When you change or add English text, it is listed under "Needs Spanish" until you add a translation. Until then that text shows in English.

Have a fluent speaker read it before it goes live, and have the company approve the Spanish legal note and application release.

### Promo products

Open **Promo products** to add or edit the large product cards on the homepage. You can also copy in a product that is already on the page. Set **Show on homepage** to no to hide one for later.

### Announcement bar and deal of the week

**Announcement bar** puts one line across the top of the page, with optional dates. **Deal of the week** can show a countdown, the quantity left, or both. The countdown uses Texas City time. The quantity does not connect to your inventory, so click **One sold** and then **Save** each time one goes out.

### Scheduling

Banners, promo cards, promo products, videos and events have a **first day** and **last day**. Whole sections do too, under **Section order > Dates**. They come on and go off by themselves, by Texas City time. Blank means always on. Use **See the preview as of this day** to check a future date.

### Sections with examples to replace

**Game**, **Hero discount**, **Events and giveaways**, **Delivery photos** and **Meet the team** start with examples. Offers and giveaway rules need Premier's approval. A delivery photo shows only after you mark that the customer agreed.

### Service requests

Requests show up under **Service requests** in the admin panel, with photos. Set each one to New, Scheduled or Done.

### Game

Players enter a full name and phone number, play, and see a prize with a code. Entries show up under **Game entries** with the date and time they played. Mark one **Used** when the customer redeems the code.

- **Prizes and chances** are in the **Game** panel. The site's server picks the prize, so it cannot be changed from a browser.
- **Promotions:** each phone number can play once per promotion. Add the next one with its first day under **Promotions** in the **Game** panel. Everyone can play again starting that day, and unused prizes from the last one stay in **Game entries**.
- **Chances are hidden** from players. Change **Show the chances to players** to yes if Premier or a lawyer wants them listed.
- **Your own game:** upload one HTML file in the **Game** panel. When the player finishes, the game should run `parent.postMessage('game-finished', '*')`. Download the starter game there to see how.
- **New pictures only:** upload a hiding place picture and a picture to find.
- Deleting an entry lets that phone number play again, which is handy for testing.

### Page uploads

Anyone with a login (admin or viewer) can open the admin panel, choose **Page uploads** and send in one or more `.html` files, up to 4 MB each. Only the admin can approve them. Approved pages appear at `/p/page-address`.

- Each page should be one complete file. Styles, code and pictures need to be inside it or linked from the web.
- Uploaded pages are sealed off, so their code cannot reach your applications or the admin panel. They also cannot save data in the visitor's browser.
- To update a page, send in a new version with the same address. The old one stays up until you approve the new one.

### Videos

Open **What's new videos** or **Want perks**, choose a file (MP4 works best, up to 200 MB) or paste a YouTube link, wait for the upload to finish, then click **Save**.

Edits are stored in Netlify, not GitHub, so uploading new code later does not erase them.

## If something goes wrong

| What you see | What to do |
|---|---|
| "Set ADMIN_PASSWORD in Netlify" | Add the variable, then trigger a new deploy |
| Page not found | The files are inside an extra folder on GitHub. Upload them again at the top level |
| "This login can only view" | You are logged in as viewer. Open a private window and log in as admin |
| "Not saved" | Check the latest deploy in Netlify finished without errors, then try again |
| "Someone else saved" | Export your work, refresh, and make the change again |
