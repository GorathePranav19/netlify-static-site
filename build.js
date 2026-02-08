const fetch = require('node-fetch');
const fs = require('fs-extra');
const path = require('path');

const WORDPRESS_API = process.env.WORDPRESS_API_URL || 'https://your-site.pantheonsite.io/wp-json';
const OUTPUT_DIR = './public';

/**
 * Fetch data from WordPress REST API
 */
async function fetchWordPressData(endpoint) {
    const response = await fetch(`${WORDPRESS_API}${endpoint}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${endpoint}: ${response.statusText}`);
    }
    return await response.json();
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/[&<>"']/g, function (m) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return map[m];
    });
}

/**
 * Generate HTML for a single post
 */
async function generateHTML(post) {
    const seoMeta = post.seo_meta || {};
    const yoastMeta = post.yoast_meta || {};

    const title = yoastMeta.title || post.title.rendered;
    const description = yoastMeta.description || seoMeta.excerpt || '';
    const ogTitle = yoastMeta.og_title || post.title.rendered;
    const ogDescription = yoastMeta.og_description || seoMeta.excerpt || '';
    const ogImage = yoastMeta.og_image || seoMeta.featured_image_url || '';
    const twitterTitle = yoastMeta.twitter_title || post.title.rendered;
    const twitterDescription = yoastMeta.twitter_description || seoMeta.excerpt || '';
    const twitterImage = yoastMeta.twitter_image || seoMeta.featured_image_url || '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${escapeHtml(seoMeta.permalink || '')}">
    
    <!-- Open Graph -->
    <meta property="og:title" content="${escapeHtml(ogTitle)}">
    <meta property="og:description" content="${escapeHtml(ogDescription)}">
    <meta property="og:image" content="${escapeHtml(ogImage)}">
    <meta property="og:url" content="${escapeHtml(seoMeta.permalink || '')}">
    <meta property="og:type" content="article">
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(twitterTitle)}">
    <meta name="twitter:description" content="${escapeHtml(twitterDescription)}">
    <meta name="twitter:image" content="${escapeHtml(twitterImage)}">
    
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <header>
        <nav>
            <a href="/">← Back to Home</a>
        </nav>
    </header>
    
    <article>
        <h1>${post.title.rendered}</h1>
        <div class="content">
            ${post.content.rendered}
        </div>
        <footer>
            <p>Published: ${new Date(post.date).toLocaleDateString()}</p>
            <p>Modified: ${new Date(seoMeta.modified || post.date).toLocaleDateString()}</p>
        </footer>
    </article>
    
    <!-- JSON-LD Schema -->
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": ${JSON.stringify(post.title.rendered)},
        "datePublished": "${post.date}",
        "dateModified": "${seoMeta.modified || post.date}",
        "description": ${JSON.stringify(description)},
        "image": ${JSON.stringify(seoMeta.featured_image_url || '')}
    }
    </script>
</body>
</html>`;
}

/**
 * Main build function
 */
async function build() {
    console.log('🚀 Starting build...');
    console.log(`📡 WordPress API: ${WORDPRESS_API}`);

    // Clean output directory
    await fs.emptyDir(OUTPUT_DIR);
    console.log('🧹 Cleaned output directory');

    try {
        // Fetch posts
        console.log('📥 Fetching posts...');
        const posts = await fetchWordPressData('/wp/v2/posts?per_page=100');
        console.log(`   Found ${posts.length} posts`);

        // Generate post pages
        console.log('📝 Generating pages...');
        for (const post of posts) {
            const html = await generateHTML(post);
            const postPath = path.join(OUTPUT_DIR, post.slug, 'index.html');
            await fs.outputFile(postPath, html);
            console.log(`   ✓ ${post.slug}`);
        }

        // Generate index page
        console.log('📄 Generating index page...');
        const indexHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Portfolio</title>
    <meta name="description" content="Welcome to my portfolio showcasing my latest work and projects">
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <header>
        <h1>My Portfolio</h1>
        <p>Welcome to my site</p>
    </header>
    
    <main>
        <h2>Latest Posts</h2>
        <ul class="post-list">
            ${posts.map(post => `
            <li>
                <a href="/${post.slug}/">
                    <h3>${post.title.rendered}</h3>
                    <p>${post.seo_meta?.excerpt || post.excerpt?.rendered || ''}</p>
                    <time>${new Date(post.date).toLocaleDateString()}</time>
                </a>
            </li>
            `).join('')}
        </ul>
    </main>
    
    <footer>
        <p>&copy; ${new Date().getFullYear()} My Portfolio. All rights reserved.</p>
    </footer>
</body>
</html>`;

        await fs.outputFile(path.join(OUTPUT_DIR, 'index.html'), indexHTML);
        console.log('   ✓ index.html');

        // Copy styles
        console.log('🎨 Copying styles...');
        await fs.copy('./styles.css', path.join(OUTPUT_DIR, 'styles.css'));
        console.log('   ✓ styles.css');

        console.log('✅ Build complete!');
        console.log(`📦 Output directory: ${OUTPUT_DIR}`);

    } catch (error) {
        console.error('❌ Build failed:', error.message);
        process.exit(1);
    }
}

// Run build
build().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
