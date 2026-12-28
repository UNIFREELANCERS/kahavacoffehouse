"use client";

import Link from "next/link";
import { useState } from "react";

export function Footer() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <footer className="footer">
      <div className="footer__top">
        <div>
          <Link className="footer__brand" href="/">
            <span>KAHAVA</span>
            <small>COFFEE HOUSE</small>
          </Link>
          <p>From bean to experience.</p>
        </div>
        <div className="footer__column">
          <h3>Explore</h3>
          <Link href="/#experience">Experience</Link>
          <Link href="/#collection">Coffee collection</Link>
          <Link href="/#cafe">The café</Link>
          <Link href="/#story">Our story</Link>
        </div>
        <div className="footer__column">
          <h3>Visit</h3>
          <p>City Centre<br />Opening hours placeholder</p>
          <a href="mailto:hello@kahava.example">hello@kahava.example</a>
        </div>
        <div className="footer__newsletter">
          <h3>House notes</h3>
          <p>Seasonal releases and café stories.</p>
          {submitted ? (
            <p className="footer__success">Thank you. You’re on the list.</p>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input id="newsletter-email" type="email" placeholder="Email address" required />
              <button type="submit">Join</button>
            </form>
          )}
        </div>
      </div>
      <div className="footer__bottom">
        <span>© 2026 Kahava Coffee House</span>
        <div><Link href="/legal/privacy">Privacy</Link><Link href="/legal/terms">Terms</Link></div>
      </div>
    </footer>
  );
}
