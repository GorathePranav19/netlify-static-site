# WP Netlify Auto Sync - Netlify Static Site Generator

This directory contains the static site generator that fetches content from WordPress and builds a static site for Netlify deployment.

## 🚀 Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Set Environment Variable**:
   ```bash
   # Create .env file or set in Netlify dashboard
   WORDPRESS_API_URL=https://your-site.pantheonsite.io/wp-json
   ```

3. **Build Locally** (optional):
   ```bash
   npm run build
   ```

4. **Deploy to Netlify**:
   - Push this folder to a GitHub repository
   - Connect repository to Netlify
   - Netlify will automatically build on push

## 📁 Files

- **package.json**: Node.js dependencies and build script
- **build.js**: Main build script that generates static HTML
- **styles.css**: CSS stylesheet for the static site
- **netlify.toml**: Netlify configuration (build settings, headers, redirects)

## ⚙️ Configuration

### Environment Variables

Set in Netlify dashboard under **Site Settings → Build & Deploy → Environment**:

```
WORDPRESS_API_URL=https://your-wordpress-site.com/wp-json
```

### Netlify Build Settings

- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `public`

## 🔧 How It Works

1. **Fetch Content**: Retrieves posts from WordPress REST API
2. **Generate HTML**: Creates static HTML files with full SEO metadata
3. **Copy Assets**: Copies CSS and other static files
4. **Output**: Generates files in `public/` directory

## 📝 SEO Features

The build script includes:

- Meta titles and descriptions
- Open Graph tags
- Twitter Card metadata
- JSON-LD structured data
- Canonical URLs
- Featured images

## 🎨 Customization

### Modify HTML Template

Edit the `generateHTML()` function in `build.js` to customize the page template.

### Update Styles

Edit `styles.css` to change the appearance of your static site.

### Add More Content Types

Modify `build.js` to fetch additional post types:

```javascript
const pages = await fetchWordPressData('/wp/v2/pages?per_page=100');
```

## 🧪 Local Testing

```bash
# Install dependencies
npm install

# Set environment variable (Windows)
$env:WORDPRESS_API_URL="https://your-site.com/wp-json"

# Set environment variable (Mac/Linux)
export WORDPRESS_API_URL="https://your-site.com/wp-json"

# Run build
npm run build

# Serve locally (requires http-server)
npx http-server public
```

## 📦 Output Structure

```
public/
├── index.html              # Homepage with post list
├── styles.css              # Stylesheet
├── post-slug-1/
│   └── index.html         # Individual post page
├── post-slug-2/
│   └── index.html
└── ...
```

## 🔒 Security Headers

The `netlify.toml` file includes security headers:

- X-Frame-Options
- X-XSS-Protection
- X-Content-Type-Options
- Referrer-Policy

## 🚀 Performance

- HTML files: No cache (always fresh)
- Static assets: 1-year cache
- CDN distribution via Netlify

## 🐛 Troubleshooting

### Build Fails

- Check `WORDPRESS_API_URL` is set correctly
- Verify WordPress REST API is accessible
- Check build logs in Netlify dashboard

### Missing Content

- Ensure posts are published (not drafts)
- Check REST API returns data: `/wp-json/wp/v2/posts`
- Verify API is not password-protected

### SEO Data Missing

- Install Yoast SEO or Rank Math in WordPress
- Ensure WP Netlify Auto Sync plugin is active
- Check REST API includes SEO fields

## 📄 License

GPL v2 or later
