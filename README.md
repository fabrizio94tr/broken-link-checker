# Broken Link Checker 🔗

A Node.js crawler that recursively scans a website to find broken links (404 errors). Useful for SEO maintenance and quality assurance.

*Uno scanner ricorsivo in Node.js che cerca link rotti (errori 404) nel tuo sito web. Utile per la manutenzione SEO e il controllo qualità.*

## Features / Caratteristiche

- **Recursive Crawling**: Follows links within your site up to a specified depth.
- **External Link Check**: Verifies that links to other sites are valid.
- **404 Detection**: Reports any URL that returns an error status.
- **Loop Prevention**: Smart handling of visited URLs to avoid infinite loops.

## Installation / Installazione

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd broken-link-checker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage / Utilizzo

Run the tool providing a starting URL:

```bash
node checker.js https://yourwebsite.com
```

### Options / Opzioni

- `-d, --depth <number>`: Set how deep the crawler should go (default: 2).

Example with depth 3:
```bash
node checker.js https://yourwebsite.com --depth 3
```

## Dependencies / Dipendenze

- **Axios**: HTTP client.
- **Cheerio**: HTML parsing.
- **Commander**: CLI interface.
