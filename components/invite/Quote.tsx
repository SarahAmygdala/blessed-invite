import Reveal from './Reveal';

/** Citation mise en valeur : verset, poème, proverbe… */
export default function Quote({ text, author }: { text: string; author?: string }) {
  return (
    <Reveal>
      <figure className="quote">
        <span className="quote-mark" aria-hidden="true">
          “
        </span>
        <blockquote>{text}</blockquote>
        {author && <figcaption>{author}</figcaption>}
      </figure>
    </Reveal>
  );
}
