import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-left">
        &copy; {new Date().getFullYear()} InsightPDF &mdash; Made with <span className="footer-heart">&#10084;&#65039;</span> for the people on the internet.
      </div>
      <div className="footer-right">
        <a href="#" className="footer-link">Privacy Notice</a>
        <a href="#" className="footer-link">Terms &amp; Conditions</a>
        <a href="#" className="footer-link">Imprint</a>
        <a href="#" className="footer-link">Contact Us</a>
        <span className="footer-lang"><span role="img" aria-label="globe">&#127760;</span> English</span>
      </div>
    </footer>
  );
}

export default Footer;
