import mermaid from 'mermaid';

// Only the pages that hold a diagram load this. Without it the reader sees the diagram's source.
for (const pre of document.querySelectorAll<HTMLElement>('pre[data-language="mermaid"]')) {
  const { svg } = await mermaid.render(`diagram-${crypto.randomUUID()}`, pre.textContent ?? '');
  const figure = document.createElement('figure');
  figure.innerHTML = svg;
  pre.replaceWith(figure);
}
