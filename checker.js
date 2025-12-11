import axios from 'axios';
import * as cheerio from 'cheerio';
import chalk from 'chalk';
import { program } from 'commander';
import { URL } from 'url';

// Set to track visited URLs to avoid infinite loops
const visited = new Set();
// Set to track broken links found
const brokenLinks = new Set();

program
    .version('1.0.0')
    .description('Broken Link Checker - Find 404 errors on your website')
    .argument('<url>', 'Starting URL to crawl')
    .option('-d, --depth <number>', 'Max recursion depth', '2')
    .action(async (url, options) => {
        console.log(chalk.cyan(`Starting crawl on ${url} with depth ${options.depth}...`));
        await crawl(url, url, 0, parseInt(options.depth));

        console.log(chalk.bold('\n--- Report ---'));
        console.log(`Visited: ${visited.size} pages`);
        console.log(`Broken Links: ${brokenLinks.size}`);

        if (brokenLinks.size > 0) {
            console.log(chalk.red('\nFound the following broken links:'));
            brokenLinks.forEach(link => console.log(`- ${link}`));
        } else {
            console.log(chalk.green('✔ No broken links found!'));
        }
    });

program.parse(process.argv);

async function crawl(currentUrl, baseUrl, currentDepth, maxDepth) {
    // Normalize URL
    if (currentUrl.endsWith('/')) currentUrl = currentUrl.slice(0, -1);

    if (visited.has(currentUrl) || currentDepth > maxDepth) return;
    visited.add(currentUrl);

    console.log(chalk.dim(`Scanning: ${currentUrl}`));

    try {
        const { data, headers } = await axios.get(currentUrl, {
            headers: { 'User-Agent': 'BrokenLinkChecker/1.0' },
            validateStatus: status => status < 400 // Throw error only if status >= 400
        });

        // Only parse HTML content
        const contentType = headers['content-type'];
        if (!contentType || !contentType.includes('text/html')) return;

        const $ = cheerio.load(data);
        const links = $('a');

        const promises = [];

        links.each((i, link) => {
            const href = $(link).attr('href');
            if (!href) return;

            try {
                const absoluteUrl = new URL(href, currentUrl).href;

                // If it's an internal link, we might want to crawl it
                if (absoluteUrl.startsWith(baseUrl)) {
                    // Recurse if not visited and depth allows
                    if (!visited.has(absoluteUrl) && currentDepth < maxDepth) {
                        promises.push(crawl(absoluteUrl, baseUrl, currentDepth + 1, maxDepth));
                    }
                } else {
                    // External link: Just check status, don't crawl
                    promises.push(checkStatus(absoluteUrl));
                }
            } catch (e) {
                // Invalid URL, ignore
            }
        });

        await Promise.all(promises);

    } catch (error) {
        // Current URL is broken
        console.log(chalk.red(`✘ Broken link detected: ${currentUrl} (${error.response ? error.response.status : error.message})`));
        brokenLinks.add(currentUrl);
    }
}

async function checkStatus(url) {
    if (visited.has(url)) return;
    visited.add(url);

    try {
        await axios.get(url, {
            headers: { 'User-Agent': 'BrokenLinkChecker/1.0' },
            timeout: 5000
        });
    } catch (error) {
        console.log(chalk.red(`✘ Broken external link: ${url} (${error.response ? error.response.status : error.message})`));
        brokenLinks.add(url);
    }
}
