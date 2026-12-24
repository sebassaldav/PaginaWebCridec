
import { Pipe, PipeTransform, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

@Pipe({
  name: 'markdown',
  standalone: true,
})
export class MarkdownPipe implements PipeTransform {
  constructor(
    private readonly sanitizer: DomSanitizer,
  ) {}

  transform(value: string | null | undefined): string {
    if (!value?.trim()) {
      return '';
    }

    const html = marked.parse(value, {
      async: false,
      gfm: true,
      breaks: true,
    });

    const cleanHtml = DOMPurify.sanitize(html);

    return this.sanitizer.sanitize(
      SecurityContext.HTML,
      cleanHtml,
    ) ?? '';
  }
}
