import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from '../src/app';

describe('Home page component', () => {
  it('renders the Sinergy Lab heading inside a main element', () => {
    const html = renderToStaticMarkup(createElement(Home));

    expect(html).toContain('<main>');
    expect(html).toContain('<h1>Sinergy Lab</h1>');
  });
});
