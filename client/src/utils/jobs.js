// Convert recruiter-supplied HTML to text without inserting it into the live page.
export function descriptionText(html) {
    const document = new DOMParser().parseFromString(String(html ?? ''), 'text/html');
    document.querySelectorAll('script, style, template, noscript').forEach(node => node.remove());
    document.querySelectorAll('p, div, li, h1, h2, h3, h4, h5, h6, br').forEach(node => node.append(document.createTextNode('\n')));
    return document.body.textContent.trim().replace(/\n{3,}/g, '\n\n');
}
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
    return error?.response?.data?.message || (error?.code === 'ECONNABORTED' ? 'The server is taking too long. Please retry.' : fallback);
}
