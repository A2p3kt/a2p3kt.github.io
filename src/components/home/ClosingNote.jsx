import './ClosingNote.css';

export function ClosingNote() {
  return (
    <section className="closing-note" aria-label="Closing note">
      <blockquote>
        <p>&ldquo;The problem with experts is that they know what can&apos;t be done.&rdquo;</p>
        <footer>
          Henry Ford <span className="closing-note-aside">· Luckily, I don&apos;t have that problem yet.</span>
        </footer>
      </blockquote>
    </section>
  );
}
