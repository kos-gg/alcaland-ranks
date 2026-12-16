import kosggLogo from '@/assets/kosgg.png';
import './footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <p className="footer-notice">
        Data from Raider.IO, Blizzard and Riot Games. Not affiliated with Blizzard Entertainment or
        Riot Games.
      </p>
      <a
        href="https://ko-fi.com/kosgg"
        target="_blank"
        rel="noopener noreferrer"
        className="footer-link"
      >
        <img src={kosggLogo} alt="KosGG" className="footer-logo" />
        <span className="footer-text">Support us on Ko-fi</span>
      </a>
    </footer>
  );
}
