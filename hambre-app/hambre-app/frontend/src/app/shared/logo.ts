import { Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  template: `
    <span class="logo">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#C8321B" />
        <path d="M8 24h24a12 12 0 0 0-24 0z" fill="#FFF8EE" />
        <rect x="8" y="26" width="24" height="3" rx="1.5" fill="#F4B41A" />
        <circle cx="20" cy="11" r="2" fill="#F4B41A" />
      </svg>
      <span>HAMBRE</span>
    </span>
  `
})
export class Logo {}
